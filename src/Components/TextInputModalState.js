import { atom } from "jotai";

const initialModalState = {
  isOpen: false,
  message: "",
  input: "Untitled",
};

export const TextInputModalData = atom(initialModalState);
