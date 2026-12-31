import { useEffect } from "react";

import { AlertCircle, CheckCircle } from "lucide-react";

function Toast({ toast, onClose }) {
  const isError = toast.type === "error";
  const Icon = isError ? AlertCircle : CheckCircle;

  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
    // Each toast has its own key, so one timer per toast is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-4 bottom-28 z-[110] flex justify-center">
      <p
        role={isError ? "alert" : "status"}
        className="animate-rise flex max-w-sm items-center gap-2.5 rounded-2xl bg-gray-900 px-4 py-3 text-sm font-medium text-white shadow-xl dark:bg-gray-700"
      >
        <Icon
          size={18}
          className={`shrink-0 ${isError ? "text-red-400" : "text-green-400"}`}
        />
        {toast.message}
      </p>
    </div>
  );
}

export default Toast;
