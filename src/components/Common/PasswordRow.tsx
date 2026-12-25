import { useAppDispatch } from "@/hooks/redux-hooks";
import { openViewPasswordModal } from "@/store/slices/credentials";
import { CredentialType } from "@/types/password-credentials";
import { cn } from "@/utils/cn";
import { Eye } from "lucide-react";

export default function PasswordRow({
  original,
  className,
  onReveal,
}: {
  original: CredentialType;
  className?: string;
  onReveal?: () => void;
}) {
  const dispatch = useAppDispatch();

  if (!original.password) return <span>---</span>;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <p className="text-black dark:text-white">●●●●●●●●●●●●</p>
      <button
        type="button"
        aria-label="View password"
        className="cursor-pointer p-1 hover:bg-primary hover:text-white transition-all rounded-md"
        onClick={() => {
          onReveal?.();
          dispatch(openViewPasswordModal(original));
        }}
      >
        <Eye size={18} />
      </button>
    </div>
  );
}
