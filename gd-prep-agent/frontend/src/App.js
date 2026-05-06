import React, { useState } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import LandingPage from "./pages/LandingPage";
import TopicPage from "./pages/TopicPage";
import ResponsePage from "./pages/ResponsePage";
import ResultsPage from "./pages/ResultsPage";
import SpeechAnalysisPage from "./pages/SpeechAnalysisPage";

export default function App() {
  const [page, setPage] = useState("landing");
  const [sessionData, setSessionData] = useState(null);
  const [evaluationData, setEvaluationData] = useState(null);
  const [userName, setUserName] = useState("");

  const navigate = (to, data) => {
    if (data) {
      if (to === "topic") setSessionData(data);
      if (to === "results") setEvaluationData(data);
    }
    setPage(to);
    window.scrollTo(0, 0);
  };

  return (
    <>
      {page === "landing" && (
        <LandingPage navigate={navigate} userName={userName} setUserName={setUserName} />
      )}
      {page === "topic" && (
        <TopicPage navigate={navigate} sessionData={sessionData} userName={userName} />
      )}
      {page === "response" && (
        <ResponsePage navigate={navigate} sessionData={sessionData} userName={userName} />
      )}
      {page === "results" && (
        <ResultsPage
          navigate={navigate}
          evaluationData={evaluationData}
          sessionData={sessionData}
          userName={userName}
        />
      )}
      {page === "speech" && (
        <SpeechAnalysisPage
          navigate={navigate}
          sessionData={sessionData}
          userName={userName}
        />
      )}
      <ToastContainer
        position="bottom-right"
        theme="dark"
        toastStyle={{ background: "#18181f", border: "1px solid #2a2a35" }}
      />
    </>
  );
}
