import { Navbar } from "./components/Navbar";
import { Rodape } from "./components/Rodape";
import { AppRoutes } from "./routes/AppRoutes";

function App() {
  return (
    <>
      <Navbar />
      <main className="conteudo-riguilida pt-4 pb-5">
        <AppRoutes />
      </main>
      <Rodape />
    </>
  );
}

export default App;
