"use client";

import { useLanguage } from "./language-context";

type Props = {
  id: string;
  en: string;
};

export default function T({ id, en }: Props) {
  const { language } = useLanguage();

  return <>{language === "id" ? id : en}</>;
}