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
    return promise;
  }, []);

  const handleChangedText = useCallback((event) => {
    const value = event.target.value;
    setModalData((prev) => ({ ...prev, input: value }));
  }, []);

  const handleClose = useCallback((result) => {
    setModalData((prev) => {
      if (prev.resolve) {
        console.log("IT SHALL BE RESOLVED!!");
        prev.resolve(result);
      } else {
        console.log("IT HAS NOT BEEN RESOLVED!");
      }
      return { isOpen: false, message: "", input: "", resolve: null };
    });
  }, []);

  const getInputModalComponent = (
    <TextInputModal
      modalData={modalData}
      onClose={handleClose}
      onTextChanged={handleChangedText}
    />
  );

  return { confirm, TextInputModal: getInputModalComponent };
}

const TextInputModal = ({ modalData, onClose, onTextChanged }) => {
  if (!modalData.isOpen) {
    return null;
  }

  return (
    <>
      <div className="Underlay" style={underlayStyle}>
        <div className="ModalBody" style={modalStyle}>
          <p>{modalData.message}</p>
          <div className="IOContainer" style={ioContainerStyle}>
            <div className="TextBar" style={textBarStyle}>
              <input
                style={inputStyle}
                type="text"
                value={modalData.input}
                onChange={onTextChanged}
                placeholder="Untitled"
              />
            </div>
            <button
              className="submitButton"
              onClick={() => {
                onClose(modalData.input);
              }}
              style={buttonStyle}
            >
              Confirm
            </button>
          </div>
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
  background: "#0A0A0A",
  border: "1.5px solid #FFFFFF",
  fontSize: "1.5rem",
  padding: "20px",
  borderRadius: "8px",
  minWidth: "300px",
  boxShadow: "0 2px 10px rgba(0,0,0,0.5), 0 0 20px rgba(255, 255, 255, 0.5)",
  alignItems: "center",
  justifyContent: "center",
};

const ioContainerStyle = {
  display: "flex",
  gap: "8px",
  alignItems: "center",
};

const buttonStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "10px",
  borderRadius: "8px",
  width: "10rem",
  height: "3rem",
  flexShrink: 0,
};

const textBarStyle = {
  flex: 1,
};

const inputStyle = {
  background: "#0A0A0A",
  borderRadius: "8px",
  borderColor: "#ffffff",
  padding: "16px",
  color: "#ffffff",
  width: "100%",
  height: "3rem",
  boxSizing: "border-box",
};
