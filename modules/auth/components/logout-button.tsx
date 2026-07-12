
"use client";

import React, { cloneElement, isValidElement, ReactElement, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";

type LogoutButtonProps = {
  children?: ReactNode;
}

const LogoutButton = ({ children }: LogoutButtonProps) => {
  const router = useRouter();

  const onLogout = async () => {
    await signOut({ redirect: false });
    router.refresh();
  };

  if (!isValidElement(children)) {
    return <span className="cursor-pointer" onClick={onLogout}>{children}</span>;
  }

  return cloneElement(children as ReactElement<any>, {
    onClick: onLogout,
    onSelect: onLogout,
  } as any);
};

export default LogoutButton
