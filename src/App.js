import React, { useRef, useState } from "react";
import SignatureCanvas from "react-signature-canvas";
import { saveAs } from "file-saver";
import Papa from "papaparse";
import JSZip from "jszip";

function App() {
  const [name, setName] = useState("");
  const [vote, setVote] = useState("");
  const [responses, setResponses] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [password, setPassword] = useState("");
  const sigCanvas = useRef();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !vote) {
      alert("Please enter your name and vote.");
      return;
    }

    const signature = sigCanvas.current
      .getTrimmedCanvas()
      .toDataURL("image/png");

    const newResponse = { name, vote, signature };
    setResponses([...responses, newResponse]);

    setName("");
    setVote("");
    sigCanvas.current.clear();
    alert("Your response has been submitted!");
  };

  const handleAdminLogin = () => {
    if (password === "admin123") {
      setIsAdmin(true);
    } else {
      alert("Wrong password!");
    }
  };

  const handleDelete = (index) => {
    const updated = [...responses];
    updated.splice(index, 1);
    setResponses(updated);
  };

  const downloadCSV = () => {
    const csv = Papa.unparse(
      responses.map((r) => ({ Name: r.name, Vote: r.vote }))
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "poll_responses.csv");
  };

  const downloadZIP = async () => {
    const zip = new JSZip();
    const csv = Papa.unparse(
      responses.map((r) => ({ Name: r.name, Vote: r.vote }))
    );
    zip.file("poll_responses.csv", csv);

    const sigFolder = zip.folder("signatures");
    responses.forEach((r, i) => {
      const imgData = r.signature.split(",")[1];
      sigFolder.file(`${r.name || "user"}_${i + 1}.png`, imgData, {
        base64: true,
      });
    });

    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, "poll_with_signatures.zip");
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-100 to-purple-200 flex flex-col items-center justify-center p-6">
      <div className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-lg">
        <h1 className="text-2xl font-bold text-center text-purple-700 mb-4">
          B.Tech CSE 5th Sem Timetable Poll
        </h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-2 border rounded-lg"
          />

          <div className="flex justify-around">
            <label className="flex items-center space-x-2">
              <input
                type="radio"
                value="Yes"
                checked={vote === "Yes"}
                onChange={(e) => setVote(e.target.value)}
              />
              <span>Yes</span>
            </label>
            <label className="flex items-center space-x-2">
              <input
                type="radio"
                value="No"
                checked={vote === "No"}
                onChange={(e) => setVote(e.target.value)}
              />
              <span>No</span>
            </label>
          </div>

          <div>
            <p className="mb-2 font-medium">Your Signature:</p>
            <SignatureCanvas
              ref={sigCanvas}
              penColor="black"
              canvasProps={{
                width: 400,
                height: 150,
                className: "border rounded-lg w-full",
              }}
            />
            <button
              type="button"
              onClick={() => sigCanvas.current.clear()}
              className="mt-2 px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
            >
              Clear
            </button>
          </div>

          <button
            type="submit"
            className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700"
          >
            Submit Response
          </button>
        </form>
      </div>

      {/* Admin Section */}
      <div className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-lg mt-6">
        {!isAdmin ? (
          <>
            <h2 className="text-lg font-bold mb-2 text-gray-700">
              Admin Access
            </h2>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2 border rounded-lg mb-2"
            />
            <button
              onClick={handleAdminLogin}
              className="w-full bg-gray-800 text-white py-2 rounded-lg hover:bg-gray-900"
            >
              Login
            </button>
          </>
        ) : (
          <>
            <h2 className="text-lg font-bold mb-4 text-gray-700">
              Responses ({responses.length})
            </h2>
            <ul className="space-y-3 max-h-60 overflow-y-auto">
              {responses.map((r, i) => (
                <li
                  key={i}
                  className="border rounded-lg p-3 flex justify-between items-center"
                >
                  <div>
                    <p>
                      <strong>{r.name}</strong> — {r.vote}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <img
                      src={r.signature}
                      alt="signature"
                      className="h-10 border"
                    />
                    <button
                      onClick={() => handleDelete(i)}
                      className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex justify-between mt-4">
              <button
                onClick={downloadCSV}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
              >
                Download CSV
              </button>
              <button
                onClick={downloadZIP}
                className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
              >
                Download ZIP
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
