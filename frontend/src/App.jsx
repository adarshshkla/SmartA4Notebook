import { useState } from "react";
import { FaUpload } from "react-icons/fa";

function App() {
  const [file, setFile] = useState(null);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a note image first!");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/process_note", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      setText(data.extracted_text || "No text found in this image.");
    } catch (err) {
      console.error(err);
      alert("Error: Unable to reach backend");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>📘 Smart A4 Notebook</h1>

      <div className="card">
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files[0])}
        />

        <button onClick={handleUpload} disabled={loading}>
          {loading ? "Processing..." : (
            <>
              <FaUpload style={{ marginRight: "8px" }} />
              Upload Note
            </>
          )}
        </button>

        {text && (
          <textarea
            readOnly
            value={text}
            placeholder="Extracted text will appear here"
          ></textarea>
        )}
      </div>
    </div>
  );
}

export default App;
