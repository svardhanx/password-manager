import dayjs from "dayjs";

export function formatCredentialTimestamp(value?: string) {
  if (!value) return "---";

  const timestamp = dayjs(value);
  return timestamp.isValid() ? timestamp.format("DD MMM YYYY, h:mm A") : "---";
}
