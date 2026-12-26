import React from "react";
import MainMenu from "./MainMenu";
import UploadScreen from "./UploadScreen";
import ReaderScreen from "./ReaderScreen";

export default function App() {
  const [screen, setScreen] = React.useState("main");
  const [notebook, setNotebook] = React.useState(null);

  const renderScreen = () => {
    switch (screen) {
      case "upload":
        return (
          <UploadScreen
            notebook={notebook}
            setNotebook={setNotebook}
            setScreen={setScreen}
          />
        );
      case "reader":
        return <ReaderScreen notebook={notebook} setScreen={setScreen} />;
      case "main":
      default:
        return <MainMenu setScreen={setScreen} setNotebook={setNotebook} />;
    }
  };

  return <>{renderScreen()}</>;
}
