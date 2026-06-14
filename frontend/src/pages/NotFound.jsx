import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="notfound-page">
      <div className="notfound-card">
        <h1>404</h1>
        <p>The page you are looking for cannot be found. Return to the dashboard and keep moving.</p>
        <Link to="/">Back to Home</Link>
      </div>
    </div>
  );
}

export default NotFound;