import { useEffect, useState } from "react";
import {
  Button,
  Checkbox,
  Modal,
  NumberInput,
  PasswordInput,
  ScrollArea,
  Textarea,
  TextInput,
} from "@mantine/core";
import { useAppDispatch, useAppSelector } from "@/hooks/redux-hooks";
import { closeCredentialModal } from "@/store/slices/credentials";
import { Controller, useForm } from "react-hook-form";
import { CredentialType } from "@/types/password-credentials";
import { zodResolver } from "@hookform/resolvers/zod";
import { credentialSchema } from "@/lib/schema/credentialSchema";
import { useSession } from "@/lib/auth-client";
import useVault from "@/hooks/use-vault-hook";
import encryptData from "@/utils/encrypt";
import toast from "react-hot-toast";
import { useAddUserCredentialMutation } from "@/hooks/useAddUserCredentialMutation";
import revealPassword from "@/utils/revealPassword";
import { useUpdateUserCredentialMutation } from "@/hooks/useUpdateUserCredentialMutation";
import { generatePassword } from "@/utils/generatePassword";
import { useNavigate } from "@tanstack/react-router";
import { logError } from "@/utils/logError";

type CredentialFormValues = CredentialType & {
  emailOptional: boolean;
  passwordOptional: boolean;
};

const defaultValues: CredentialFormValues = {
  websiteName: "",
  websiteLink: "",
  email: "",
  emailOptional: false,
  password: "",
  passwordOptional: false,
  phone_number: "",
  notes: "",
  username: "",
};

export default function CredentialFormModal() {
  const [hasPasswordEncryptionFailed, setHasPasswordEncryptionFailed] =
    useState<boolean>(false);

  const navigate = useNavigate();

  const status = useAppSelector(
    (state) => state.credentials.credentialModal.status,
  );

  const helperData = useAppSelector(
    (state) => state.credentials.credentialModal.helperData,
  );

  const credentialMode = helperData?.mode;

  const dispatch = useAppDispatch();

  const { data: session } = useSession();

  const { encryptionKey, lockVault } = useVault();

  const addUserCredentialMutation = useAddUserCredentialMutation();

  const updateUserCredentialMutation = useUpdateUserCredentialMutation();

  const {
    control,
    reset,
    formState: { errors },
    handleSubmit,
    setValue,
    trigger,
  } = useForm<CredentialFormValues>({
    defaultValues,
    resolver: zodResolver(credentialSchema),
  });

  function handleClose() {
    dispatch(closeCredentialModal());
    reset(defaultValues);
  }

  function handleGeneratePassword() {
    setValue("password", generatePassword());
  }

  function handleReUnlock() {
    lockVault();
    handleClose();
    navigate({ to: "/auth/unlock", replace: true });
  }

  async function credentialsSubmitHandler(data: CredentialType) {
    if (!encryptionKey) {
      toast.error("Error while submitting a request");
      return;
    }

    const userId = session?.user.id;

    data.userId = userId;

    try {
      const encryptedPassword = data.password
        ? await encryptData(data.password, encryptionKey)
        : "";

      const payload = {
        userId: data.userId,
        websiteName: data.websiteName,
        websiteLink: data.websiteLink || "",
        email: data.email,
        password: encryptedPassword,
        phone_number: data.phone_number ?? "",
        username: data.username || "",
        notes: data.notes || "",
        ...(credentialMode === "edit" && { _id: helperData?.data?._id }),
      };

      if (credentialMode === "create") {
        await addUserCredentialMutation.mutateAsync(payload);
      }

      if (credentialMode === "edit") {
        await updateUserCredentialMutation.mutateAsync(payload);
      }

      handleClose();
    } catch (error) {
      logError("Error requesting a mutation", error);
    }
  }

  useEffect(() => {
    const data = helperData?.data;

    if (credentialMode !== "edit" || !data) return;

    let active = true;

    (async function () {
      try {
        const email = data.email ?? "";
        const password = data.password
          ? await revealPassword(data.password, encryptionKey!)
          : "";

        if (!active) return;

        reset({
          ...data,
          email,
          emailOptional: !email,
          password,
          passwordOptional: !password,
          phone_number: data.phone_number ?? "",
        });
      } catch (error) {
        if (!active) return;

        logError("error", error);
        setHasPasswordEncryptionFailed(true);
      }
    })();

    return () => {
      active = false;
      setHasPasswordEncryptionFailed(false);
    };
  }, [credentialMode, encryptionKey, helperData?.data, reset]);

  return (
    <Modal
      withCloseButton
      centered
      size={"lg"}
      opened={status}
      onClose={handleClose}
      scrollAreaComponent={ScrollArea.Autosize}
      title={
        <div className="flex flex-col gap-2 ">
          <h2 className="text-heading dark:text-white font-semibold">
            {credentialMode === "create"
              ? "Add New Password"
              : "Update Password"}
          </h2>
          <p className="text-sub-heading dark:text-white font-normal text-sm">
            {credentialMode === "create"
              ? "Enter the details for the new entry"
              : `Update the details for ${helperData?.data?.websiteName}`}
          </p>
        </div>
      }
    >
      {hasPasswordEncryptionFailed ? (
        <p className="text-sm dark:text-white text-black text-center py-2">
          Failed to decrypt password.{" "}
          <span className="underline cursor-pointer" onClick={handleReUnlock}>
            Re-unlock
          </span>{" "}
          vault.
        </p>
      ) : (
        <form
          className="flex flex-col gap-2"
          onSubmit={handleSubmit(credentialsSubmitHandler)}
        >
          <Controller
            control={control}
            name="websiteName"
            render={({ field }) => {
              return (
                <TextInput
                  {...field}
                  label="Website Name"
                  placeholder="Enter the website name"
                  error={errors.websiteName?.message}
                  classNames={{
                    label: "dark:text-white! text-heading!",
                  }}
                />
              );
            }}
          />
          <Controller
            control={control}
            name="websiteLink"
            render={({ field }) => {
              return (
                <TextInput
                  {...field}
                  label="Website Link (optional)"
                  placeholder="Enter the website link"
                  error={errors.websiteLink?.message}
                  classNames={{
                    label: "dark:text-white! text-heading!",
                  }}
                />
              );
            }}
          />
          <Controller
            control={control}
            name="email"
            render={({ field }) => {
              return (
                <>
                  <TextInput
                    {...field}
                    label="Email address"
                    placeholder="Enter email address"
                    type="email"
                    error={errors.email?.message}
                    classNames={{
                      label: "dark:text-white! text-heading!",
                    }}
                  />
                  <Controller
                    control={control}
                    name="emailOptional"
                    render={({ field: { value, onChange, ...field } }) => (
                      <Checkbox
                        {...field}
                        checked={value}
                        onChange={(event) => {
                          onChange(event.currentTarget.checked);
                          void trigger("email");
                        }}
                        label="Mark as optional"
                        size="xs"
                      />
                    )}
                  />
                </>
              );
            }}
          />
          <Controller
            control={control}
            name="password"
            render={({ field }) => {
              return (
                <div className="flex flex-col gap-1">
                  <PasswordInput
                    {...field}
                    label="Password"
                    placeholder="Enter password"
                    error={errors.password?.message}
                    classNames={{
                      label: "dark:text-white! text-heading!",
                    }}
                  />
                  <p
                    className="text-xs cursor-pointer hover:underline underline-offset-2 text-primary"
                    onClick={handleGeneratePassword}
                  >
                    Generate a password
                  </p>
                  <Controller
                    control={control}
                    name="passwordOptional"
                    render={({ field: { value, onChange, ...field } }) => (
                      <Checkbox
                        {...field}
                        checked={value}
                        onChange={(event) => {
                          onChange(event.currentTarget.checked);
                          void trigger("password");
                        }}
                        label="Mark as optional"
                        size="xs"
                      />
                    )}
                  />
                </div>
              );
            }}
          />
          <Controller
            control={control}
            name="phone_number"
            render={({ field: { onChange, ...field } }) => (
              <NumberInput
                {...field}
                label="Phone number (optional)"
                placeholder="Enter phone number"
                type="tel"
                allowDecimal={false}
                allowNegative={false}
                trimLeadingZeroesOnBlur={false}
                withKeyboardEvents={false}
                hideControls
                onValueChange={({ value }, { source }) => {
                  if (source === "event") onChange(value);
                }}
                error={errors.phone_number?.message}
                classNames={{
                  label: "dark:text-white! text-heading!",
                }}
              />
            )}
          />
          <Controller
            control={control}
            name="username"
            render={({ field }) => {
              return (
                <TextInput
                  {...field}
                  label="Username (optional)"
                  placeholder="Enter username"
                  error={errors.username?.message}
                  classNames={{
                    label: "dark:text-white! text-heading!",
                  }}
                />
              );
            }}
          />
          <Controller
            control={control}
            name="notes"
            render={({ field }) => {
              return (
                <Textarea
                  {...field}
                  label="Notes (optional)"
                  placeholder="Enter any notes..."
                  error={errors.notes?.message}
                  autosize
                  classNames={{
                    label: "dark:text-white! text-heading!",
                  }}
                />
              );
            }}
          />
          <div className="flex p-2 justify-end w-full">
            <Button
              type="submit"
              loading={
                addUserCredentialMutation.isPending ||
                updateUserCredentialMutation.isPending
              }
            >
              {credentialMode === "create" ? "Submit" : "Update Entry"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
