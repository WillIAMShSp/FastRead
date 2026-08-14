import useTextInputModal from "../../Components/TextInputModal";
import { mainMenuStyles } from "./styles";
import "./styles.css";

export default function MainMenu() {
  const { confirm, TextInputModal } = useTextInputModal();

  const handleCreate = async () => {
    const notebookName = await confirm(
      "Please insert the name of your new notebook",
    );
    console.log(notebookName, " notebook should be created");
    if (notebookName) {
      await window.filesystem.createNotebook(notebookName);
    }
  };

  return (
    <>
      <div style={mainMenuStyles.container}>
        <h1 style={mainMenuStyles.title}>FastRead</h1>

        <button style={mainMenuStyles.button} onClick={handleCreate}>
          Create Notebook
        </button>
        {TextInputModal}
      </div>
    </>
  );
}
