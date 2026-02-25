import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { UploadPage } from "@/pages/UploadPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { DrillDownPage } from "@/pages/DrillDownPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<UploadPage />} />
          <Route path="/dashboard/:surveyId" element={<DashboardPage />} />
          <Route path="/dashboard/:surveyId/topics/:topicId" element={<DrillDownPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
