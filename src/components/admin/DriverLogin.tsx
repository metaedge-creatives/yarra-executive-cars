import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, KeyRound, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getDriverLogin, changeDriverLogin } from "@/lib/trip.functions";
import { Route as AdminRoute } from "@/routes/_authenticated/admin";
import { appConfirm } from "@/components/ui/app-dialog";
import { tripTime } from "@/lib/trips";
export function DriverLogin({ id }: { id: string }) {
  const { isAdmin } = AdminRoute.useRouteContext();
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["driver-login", id],
    enabled: isAdmin,
    queryFn: () => getDriverLogin({ data: { id } }),
  });
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function change(action: "create" | "password" | "remove") {
    if (
      action === "remove" &&
      !(await appConfirm(
        "Remove this driver login? The chauffeur record and journey history will remain.",
      ))
    )
      return;
    setBusy(true);
    setMessage("");
    try {
      await changeDriverLogin({
        data: {
          id,
          action,
          ...(action === "create" ? { email } : {}),
          ...(action !== "remove" ? { password } : {}),
        },
      });
      await qc.invalidateQueries({ queryKey: ["driver-login", id] });
      setPassword("");
      setOpen(false);
      setMessage(
        action === "remove"
          ? "Driver login removed."
          : "Login saved. Share credentials privately; no invitation email was sent.",
      );
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Login could not be changed.");
    } finally {
      setBusy(false);
    }
  }
  function generate() {
    const values = crypto.getRandomValues(new Uint8Array(18));
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@";
    setPassword(Array.from(values, (v) => alphabet[v % alphabet.length]).join(""));
    setShow(true);
  }
  if (!isAdmin) return null;
  return (
    <div className="mt-5 space-y-3 border-t border-border pt-4">
      {query.error ? (
        <p className="text-sm text-destructive">Login details unavailable.</p>
      ) : query.data ? (
        <div className="space-y-1">
          <p className="break-words text-sm">Login: {query.data.email}</p>
          {query.data.lastSignIn && (
            <p className="text-xs text-muted-foreground">
              Last sign in {tripTime(query.data.lastSignIn)}
            </p>
          )}
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          disabled={busy || query.isPending || query.isError}
          onClick={() => setOpen((v) => !v)}
        >
          <KeyRound />
          {query.data ? "Change password" : "Create driver login"}
        </Button>
        {query.data && (
          <Button
            aria-label="Remove driver login"
            title="Remove driver login"
            variant="outline"
            size="icon"
            disabled={busy}
            onClick={() => void change("remove")}
          >
            <Trash2 />
          </Button>
        )}
      </div>
      {open && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void change(query.data ? "password" : "create");
          }}
          className="space-y-3"
        >
          {!query.data && (
            <label className="block text-sm">
              Driver login email
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="admin-input mt-2"
              />
            </label>
          )}
          <label className="block text-sm">
            New driver password
            <input
              type={show ? "text" : "password"}
              minLength={10}
              maxLength={128}
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="admin-input mt-2"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={show ? "Hide driver password" : "Show driver password"}
              onClick={() => setShow((v) => !v)}
            >
              {show ? <EyeOff /> : <Eye />}
            </Button>
            <Button type="button" variant="outline" onClick={generate}>
              <RefreshCw />
              Generate
            </Button>
            <Button type="submit" disabled={busy}>
              Save login
            </Button>
          </div>
        </form>
      )}
      {message && (
        <p role="status" className="break-words text-sm">
          {message}
        </p>
      )}
    </div>
  );
}
