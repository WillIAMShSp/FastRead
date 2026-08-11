import { useState, useCallback } from "react";
import { useAtom } from "jotai";
import { TextInputModalData } from "./TextInputModalState";

export default function TextInputModal({ message }) {
  const [data, setData] = useAtom(TextInputModalData);
  const [resolve, setResolve] = useState(() => () => {});

  return useCallback(
    (message) => {
      setData({ message });
      const promise = new Promise((_resolve) => {
        setResolve(() => _resolve);
      });
      return promise;
    },
    [setData],
  );
}
