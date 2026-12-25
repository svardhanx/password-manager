import { Button } from "@mantine/core";
import { useNavigate } from "@tanstack/react-router";

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-y-4 flex-auto">
      <img
        src="/assets/images/not-found-img.svg"
        alt="not-found"
        width={300}
        height={300}
        loading="eager"
      />
      <div className="text-light-black-primary text-sm flex flex-col items-center">
        <h2 className="text-2xl font-medium text-heading dark:text-white">
          Destination Not Found.
        </h2>
        <p className="font-normal text-sub-heading">
          It looks like this journey didn’t go as planned. Let’s set the right
          route.
        </p>
      </div>

      <Button
        className={"cursor-pointer h-[2.8rem] rounded-sm font-normal"}
        onClick={() => navigate({ to: "/" })}
        size="lg"
      >
        Back to Home
      </Button>
    </div>
  );
}
