import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/redux-hooks";
import { openCredentialModal } from "@/store/slices/credentials";
import { CredentialType } from "@/types/password-credentials";
import { ActionIcon, Button, Menu, TextInput } from "@mantine/core";
import DataTable from "@/ui/datatable";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import {
  ArrowUpDown,
  Check,
  LayoutGrid,
  List,
  PlusCircle,
  Search,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { useGetUserCredentialsQuery } from "@/hooks/useGetUserCredentialsQuery";
import ViewPasswordModal from "./Modals/ViewPasswordModal";
import { useNavigate } from "@tanstack/react-router";
import useVault from "@/hooks/use-vault-hook";
import CredentialFormModal from "./Modals/CredentialFormModal";
import CredentialDetailsModal from "./Modals/CredentialDetailsModal";
import DeleteCredentialPopup from "./Modals/DeleteCredentialPopup";
import { useDebouncedState, useOs } from "@mantine/hooks";
import PaginationComponent from "../Common/PaginationComponent";
import PasswordRow from "../Common/PasswordRow";
import MenuComponent from "../Common/MenuComponent";
import CredentialCard from "../Common/CredentialCard";
import { nanoid } from "nanoid";
import { ViewType } from "@/types/view-type";
import { useGetUserSecurityQuery } from "@/hooks/useGetUserSecurityQuery";
import toast from "react-hot-toast";
import { clearPassword } from "@/store/slices/common";
import { logError } from "@/utils/logError";
import { formatCredentialTimestamp } from "@/utils/formatCredentialTimestamp";
import SubHeader from "../Common/SubHeader";

const columnHelper = createColumnHelper<CredentialType>();
const sortOptions = ["earliest", "latest"] as const;

export default function CredentialsComponent() {
  const dispatch = useAppDispatch();

  const { password } = useAppSelector((store) => store.common);

  const os = useOs();

  const [view, setView] = useState<ViewType>(os === "ios" ? "grid" : "table");

  const [rowsPerPage, setRowsPerPage] = useState<string | null>("10");

  const [page, setPage] = useState<number>(1);
  const [sortOrder, setSortOrder] =
    useState<(typeof sortOptions)[number]>("earliest");

  const [search, setSearch] = useDebouncedState("", 400);

  const { data: session } = useSession();

  const { data: userSaltData, dataUpdatedAt: userSaltDataUpdatedAt } =
    useGetUserSecurityQuery(
      { id: session?.user.id },
      Boolean(session?.user.id),
    );

  const navigate = useNavigate();

  const { unlockVault } = useVault();

  const userId = session?.user.id;

  // ! GET CREDENTIALS API HERE
  const { data: credentialsData, isFetching: credentialsDataLoading } =
    useGetUserCredentialsQuery(
      {
        params: userId!,
        queryParams: {
          page: page,
          limit: rowsPerPage!,
          sort: sortOrder,
          ...(search && { search }),
        },
      },
      Boolean(userId),
    );

  const totalPages = credentialsData?.data?.totalPages ?? 0;
  const totalDocs = credentialsData?.data?.totalDocs ?? 0;

  const credentials = useMemo(() => {
    const credentials: CredentialType[] = credentialsData?.data?.docs ?? [];

    return credentials.map((credential) => ({
      _id: credential?._id,
      // userId: credential.userId,
      websiteLink: credential?.websiteLink,
      websiteName: credential.websiteName,
      email: credential.email,
      password: credential.password,
      phone_number: credential.phone_number,
      username: credential.username,
      notes: credential.notes,
      createdAt: credential.createdAt,
      updatedAt: credential.updatedAt,
    }));
  }, [credentialsData]);

  async function copyEmailAddressToClipboard(email: string) {
    if (email === "" || !email) return;

    await navigator.clipboard.writeText(email);

    toast.success("email address copied");
  }

  const columns: ColumnDef<CredentialType>[] = [
    columnHelper.accessor("websiteLink", {
      header: "Website Link",
      cell: (info) => {
        const websiteLink = info.getValue();

        if (!websiteLink || websiteLink === "") {
          return "---";
        }

        return (
          <a
            href={websiteLink}
            target="_blank"
            className="cursor-pointer hover:underline"
          >
            {websiteLink}
          </a>
        );
      },
    }) as ColumnDef<CredentialType>,
    columnHelper.accessor("websiteName", {
      header: "Website Name",
    }) as ColumnDef<CredentialType>,
    columnHelper.accessor("email", {
      header: "Email",
      cell: (info) => {
        const value = info.getValue();

        return (
          <p
            className="cursor-pointer"
            title="Click to copy"
            onClick={() => copyEmailAddressToClipboard(value)}
          >
            {value ? value : "---"}
          </p>
        );
      },
    }) as ColumnDef<CredentialType>,
    columnHelper.accessor("phone_number", {
      header: "Phone Number",
      cell: (info) => info.getValue() || "---",
    }) as ColumnDef<CredentialType>,
    columnHelper.accessor("password", {
      header: "Password",
      cell: (info) => {
        const original = info.row.original;
        return <PasswordRow original={original} />;
      },
    }) as ColumnDef<CredentialType>,
    columnHelper.accessor("username", {
      header: "Username",
      cell: (info) => {
        const username = info.getValue();

        if (!username || username === "") {
          return "---";
        }

        return username;
      },
    }) as ColumnDef<CredentialType>,
    columnHelper.accessor("notes", {
      header: "Notes",
      cell: (info) => {
        const notes = info.getValue();

        if (!notes || notes === "") {
          return "---";
        }

        return notes;
      },
    }) as ColumnDef<CredentialType>,
    columnHelper.accessor("createdAt", {
      header: "Added on",
      cell: (info) => formatCredentialTimestamp(info.getValue()),
    }) as ColumnDef<CredentialType>,
    columnHelper.accessor("updatedAt", {
      header: "Updated on",
      cell: (info) => formatCredentialTimestamp(info.getValue()),
    }) as ColumnDef<CredentialType>,
    columnHelper.display({
      id: "actions",
      header: "Actions",
      cell: (info) => {
        const original = info.row.original;
        return <MenuComponent original={original} />;
      },
    }),
  ];

  useEffect(() => {
    if (!userSaltDataUpdatedAt) return;

    async function unlock() {
      try {
        const key = await unlockVault(password, userSaltData?.salt);
        if (!key) throw new Error("Error generating encryption key");
        navigate({ to: "/credentials", replace: true });
      } catch (error) {
        logError("error occurred when generating an encryption key", error);
        navigate({ to: "/auth/unlock" });
      } finally {
        clearPassword();
      }
    }

    unlock();
  }, [
    password,
    navigate,
    userSaltData?.salt,
    unlockVault,
    userSaltDataUpdatedAt,
  ]);

  return (
    <div className="flex flex-auto flex-col gap-3 items-center p-4">
      <div className="flex flex-col md:flex-row p-2 gap-2 justify-between w-full">
        <div className="flex gap-2 items-center justify-between w-full">
          <h2 className="font-bold text-lg md:text-2xl text-black dark:text-white">
            My Credentials
          </h2>
          <Button
            onClick={() =>
              dispatch(openCredentialModal({ mode: "create", data: null }))
            }
            leftSection={<PlusCircle size={14} />}
          >
            Add New
          </Button>
        </div>
      </div>

      <TextInput
        defaultValue={search}
        onChange={(e) => {
          setSearch(e.currentTarget.value);
          setPage(1);
        }}
        placeholder="Search by website name or email address..."
        className="w-full"
        leftSection={<Search size={18} />}
      />

      <div className="card-base w-full">
        <section className="flex gap-2 mb-4 items-center justify-end md:justify-between w-full flex-auto">
          <SubHeader
            title={"Credentials"}
            description={"A list of all the credentials"}
          />
          <div className="flex items-center gap-2">
            <Menu shadow="md" position="bottom-end">
              <Menu.Label>Sort by</Menu.Label>
              <Menu.Target>
                <ActionIcon variant="transparent" aria-label="Sort credentials">
                  <ArrowUpDown
                    size={17}
                    className="text-heading dark:text-white"
                  />
                </ActionIcon>
              </Menu.Target>
              <Menu.Dropdown>
                {sortOptions.map((option) => (
                  <Menu.Item
                    key={option}
                    aria-current={sortOrder === option ? "true" : undefined}
                    rightSection={sortOrder === option && <Check size={14} />}
                    onClick={() => {
                      setSortOrder(option);
                      setPage(1);
                    }}
                  >
                    Sort by {option}
                  </Menu.Item>
                ))}
              </Menu.Dropdown>
            </Menu>
            <section className="flex items-center gap-1 rounded-md border-2 dark:border-none dark:bg-heading bg-white p-1">
              <Button
                className="w-fit transition-all"
                size="xs"
                variant={view === "table" ? "primary" : "transparent"}
                onClick={() => setView("table")}
                  aria-label="Table view"
              >
                <List size={18} className="text-heading dark:text-white" />
              </Button>
              <Button
                className="w-fit transition-all"
                size="xs"
                variant={view === "grid" ? "primary" : "transparent"}
                onClick={() => setView("grid")}
                  aria-label="Grid view"
              >
                <LayoutGrid
                  size={18}
                  className="text-heading dark:text-white"
                />
              </Button>
            </section>
          </div>
        </section>

        {view === "table" && (
          <DataTable<CredentialType>
            columns={columns}
            data={credentials}
            noDataText="Your credentials list is currently empty. Click the 'Add New' button to fill it up."
            isLoading={credentialsDataLoading}
          />
        )}
        {view === "grid" && (
          <section className="w-full flex flex-wrap gap-2 md:grid md:grid-cols-4 md:gap-4 my-2">
            {credentials.map((credential) => (
              <CredentialCard key={nanoid()} credential={credential} />
            ))}
          </section>
        )}

        <PaginationComponent
          page={page}
          setPage={setPage}
          rowsPerPage={rowsPerPage}
          setRowsPerPage={setRowsPerPage}
          totalDocs={totalDocs}
          totalPages={totalPages}
          view={view}
        />
      </div>
      <CredentialFormModal />
      <CredentialDetailsModal />
      <ViewPasswordModal />
      <DeleteCredentialPopup />
    </div>
  );
}
