import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type OAuthNamespace = {
  getAuthorizationDetails: (id: string) => Promise<{ data: any; error: any }>;
  approveAuthorization: (id: string) => Promise<{ data: any; error: any }>;
  denyAuthorization: (id: string) => Promise<{ data: any; error: any }>;
};

const oauth = (supabase.auth as unknown as { oauth: OAuthNamespace }).oauth;

export default function OAuthConsent() {
  const [params] = useSearchParams();
  const authorizationId = params.get("authorization_id") ?? "";
  const [details, setDetails] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!authorizationId) {
        setError("Falta el parámetro authorization_id");
        return;
      }
      const { data: sess } = await supabase.auth.getSession();
      if (!sess.session) {
        setNeedsLogin(true);
        return;
      }
      const { data, error: detailsError } = await oauth.getAuthorizationDetails(authorizationId);
      if (!active) return;
      if (detailsError) {
        setError(detailsError.message);
        return;
      }
      const immediate = data?.redirect_url ?? data?.redirect_to;
      if (immediate && !data?.client) {
        window.location.href = immediate;
        return;
      }
      setDetails(data);
    })();
    return () => {
      active = false;
    };
  }, [authorizationId]);

  async function decide(approve: boolean) {
    setBusy(true);
    const { data, error: decisionError } = approve
      ? await oauth.approveAuthorization(authorizationId)
      : await oauth.denyAuthorization(authorizationId);
    if (decisionError) {
      setBusy(false);
      setError(decisionError.message);
      return;
    }
    const target = data?.redirect_url ?? data?.redirect_to;
    if (!target) {
      setBusy(false);
      setError("El servidor de autorización no devolvió una URL de redirección.");
      return;
    }
    window.location.href = target;
  }

  const shell = (children: React.ReactNode) => (
    <main className="min-h-screen flex items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md">{children}</Card>
    </main>
  );

  if (needsLogin) {
    return shell(
      <>
        <CardHeader>
          <CardTitle>Inicia sesión para continuar</CardTitle>
          <CardDescription>
            Debes iniciar sesión en esta app para autorizar la conexión. Inicia sesión en otra pestaña y vuelve a
            cargar esta página.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={() => window.location.reload()} className="w-full">
            Ya inicié sesión, reintentar
          </Button>
        </CardContent>
      </>,
    );
  }

  if (error) {
    return shell(
      <CardHeader>
        <CardTitle>No se pudo cargar la solicitud</CardTitle>
        <CardDescription>{error}</CardDescription>
      </CardHeader>,
    );
  }

  if (!details) {
    return shell(
      <CardHeader>
        <CardTitle>Cargando…</CardTitle>
        <CardDescription>Preparando la solicitud de autorización.</CardDescription>
      </CardHeader>,
    );
  }

  const clientName = details.client?.name ?? "una aplicación";

  return shell(
    <>
      <CardHeader>
        <CardTitle>Conectar {clientName}</CardTitle>
        <CardDescription>
          {clientName} podrá leer y registrar tus datos financieros en peso-tracker-pocket actuando como tú.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex gap-3">
        <Button disabled={busy} onClick={() => decide(true)} className="flex-1">
          Aprobar
        </Button>
        <Button disabled={busy} variant="outline" onClick={() => decide(false)} className="flex-1">
          Denegar
        </Button>
      </CardContent>
    </>,
  );
}