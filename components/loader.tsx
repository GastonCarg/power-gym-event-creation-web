import { Dumbbell } from "lucide-react";

export const Loader = () => {
  return (
    <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Dumbbell className="h-8 w-8 text-blue-600 mx-auto animate-spin" />
        </div>
      </div>
  )
}
