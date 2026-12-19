import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import { ButtonLink, Button } from "../ui/Button";
import { StatusPage } from "./StatusPage";

export function RouteErrorPage() {
  const error = useRouteError();
  const isRouteError = isRouteErrorResponse(error);
  const description = isRouteError
    ? error.statusText || "The requested page could not be opened."
    : "Something unexpected happened while loading this page. It isn’t your fault.";

  return (
    <StatusPage
      standalone
      code={isRouteError ? String(error.status) : "Oops"}
      title="We couldn’t open this page"
      description={description}
    >
      <ButtonLink to="/" variant="primary">
        Back to stays
      </ButtonLink>
      <Button variant="outline" onClick={() => window.location.reload()}>
        Try again
      </Button>
    </StatusPage>
  );
}
