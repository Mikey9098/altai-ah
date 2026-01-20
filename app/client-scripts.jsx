"use client";

import { useEffect, useRef } from "react";
import { initUi } from "./ui";

export default function ClientScripts() {
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) {
      return;
    }
    startedRef.current = true;
    initUi();
    void import("../main.js");
  }, []);

  return null;
}
