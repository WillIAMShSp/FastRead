import { useState, useCallback, useEffect } from "react";
import { TextInputModalData } from "./TextInputModalState";

export default function useTextInputModal() {
  const [modalData, setModalData] = useState(TextInputModalData);

  const confirm = useCallback((message) => {
    const promise = new Promise((resolve, reject) => {
      setModalData({
        isOpen: true,
        message,
        input: "",
        resolve,
      });
    });
  }, []);

  const handleChangedText = (event) => {
    setModalData({ ...modalData, input: event.target.value });
  };
  const handleClose = (result) => {
    if (modalData.resolve) {
      modalData.resolve(result);
    }

    setModalData({ isOpen: false, message: "", input: "", resolve: null });
  };

  const TextInputModal = () => {
    if (!modalData.isOpen) {
      return null;
    }

    return (
      <>
        <div className="Underlay" style={underlayStyle}>
          <div className="ModalBody" style={modalStyle}>
            <p>{modalData.message}</p>
            <div className="TextBar">
              <input
                type="text"
                value={modalData.input}
                onChange={handleChangedText}
                placeholder="Untitled"
              />
            </div>
            <button
              className="submitButton"
              onClick={() => {
                handleClose(modalData.input);
              }}
              style={buttonStyle}
            >
              Set
            </button>
          </div>
        </div>
      </>
    );
  };

  const underlayStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  };

  const modalStyle = {
    background: "#fff",
    padding: "20px",
    borderRadius: "8px",
    minWidth: "300px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
  };

  const buttonStyle = {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "20px",
  };

  return { confirm, TextInputModal };
}
