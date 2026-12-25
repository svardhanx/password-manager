import { useAppDispatch, useAppSelector } from "@/hooks/redux-hooks";
import { closeCredentialDetailsModal } from "@/store/slices/credentials";
import { formatCredentialTimestamp } from "@/utils/formatCredentialTimestamp";
import { Modal } from "@mantine/core";
import PasswordRow from "../../Common/PasswordRow";

export default function CredentialDetailsModal() {
  const dispatch = useAppDispatch();
  const { status, helperData: credential } = useAppSelector(
    (state) => state.credentials.credentialDetails,
  );

  function handleClose() {
    dispatch(closeCredentialDetailsModal());
  }

  const details = credential && [
    { label: "Website name", value: credential.websiteName },
    { label: "Website link", value: credential.websiteLink },
    { label: "Email", value: credential.email },
    { label: "Phone number", value: credential.phone_number },
    { label: "Username", value: credential.username },
    {
      label: "Password",
      value: <PasswordRow original={credential} onReveal={handleClose} />,
    },
    { label: "Notes", value: credential.notes },
    {
      label: "Added on",
      value: formatCredentialTimestamp(credential.createdAt),
    },
    {
      label: "Updated on",
      value: formatCredentialTimestamp(credential.updatedAt),
    },
  ];

  return (
    <Modal
      opened={status}
      onClose={handleClose}
      centered
      title="Credential details"
    >
      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        {details?.map(({ label, value }) => (
          <div key={label} className="min-w-0">
            <dt className="font-medium text-heading dark:text-white">
              {label}
            </dt>
            <dd className="mt-1 whitespace-pre-wrap wrap-anywhere text-sub-heading dark:text-white">
              {value || "---"}
            </dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}
