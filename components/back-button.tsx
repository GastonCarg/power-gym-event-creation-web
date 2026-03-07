import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "./ui";

interface IGoBackProps {
  children: React.ReactNode;
}

interface IGoBackButtonProps {
  href: string;
  text: string;
}

interface GoBackTitleProps {
  title: string;
}

const GoBackRoot = ({ children }: IGoBackProps) => {
  return <div className="flex items-center gap-4">{children}</div>;
};

const ButtonContent = ({ href, text }: IGoBackButtonProps) => {
  return (
    <Link href={href}>
      <Button variant="ghost" size="icon" className="p-0">
        <ArrowLeft className="w-5 h-5" />
        <span className="sr-only">{text}</span>
      </Button>
    </Link>
  );
};

const Title = ({ title }: GoBackTitleProps) => {
  return <h1 className="text-3xl font-bold">{title}</h1>;
};

export const GoBack = Object.assign(GoBackRoot, {
  Button: ButtonContent,
  Title: Title,
});
