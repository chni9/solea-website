import Link from "next/link";
import {adminQuiet} from "@/components/admin/styles";
import {revokeAssistant} from "@/lib/admin/actions";
import {assistantUrl, listConnections} from "@/lib/admin/assistants";
import {formatWhen} from "@/lib/contact/labels";

const steps = [
  "Dans Claude, sur claude.ai ou dans l'application, ouvrez Paramètres, puis Connecteurs.",
  "Choisissez « Ajouter un connecteur personnalisé ». Nommez-le Soléa et collez l'adresse ci-dessus.",
  "Cliquez sur « Se connecter ». Une page Soléa s'ouvre : entrez le mot de passe de cette administration.",
  "Dans une conversation, demandez par exemple : « Change le titre du haut de l'accueil » ou « Montre-moi les messages non lus ».",
];

export default async function AssistantPage() {
  const url = assistantUrl();
  const connections = url ? await listConnections() : [];

  return (
    <main className="mx-auto w-full max-w-[860px] px-5 py-12">
      <Link href="/admin" className="inline-flex min-h-11 items-center label text-brand">
        Retour
      </Link>
      <h1 className="mt-6 font-display text-5xl text-brand">Assistant IA</h1>
      <p className="mt-4 max-w-2xl text-lg">
        Un assistant comme Claude peut modifier les textes, les pôles, le programme et les photos, et lire les messages,
        à votre demande. Il agit avec les mêmes droits que vous ici. Chaque modification est en ligne aussitôt.
      </p>

      {url ? (
        <>
          <h2 className="mt-10 font-display text-3xl text-brand">Adresse à coller dans Claude</h2>
          <p className="mt-4 rounded-md border border-line bg-white px-5 py-4 font-mono text-lg break-all select-all">{url}</p>
          <ol className="mt-6 grid list-decimal gap-3 pl-6 text-lg">
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>

          <h2 className="mt-12 font-display text-3xl text-brand">Assistants connectés</h2>
          {connections.length === 0 ? (
            <p className="mt-4 rounded-md border border-line bg-white px-6 py-6 text-lg">Aucun assistant connecté.</p>
          ) : (
            <ul className="mt-4 grid gap-4">
              {connections.map((connection) => (
                <li key={connection.id} className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-line bg-white px-6 py-5">
                  <div>
                    <p className="font-display text-2xl text-brand">{connection.client}</p>
                    <p className="mt-1 text-lg text-muted">
                      Connecté le {formatWhen(connection.createdAt)}
                      {connection.lastUsedAt ? `, utilisé le ${formatWhen(connection.lastUsedAt)}` : ", pas encore utilisé"}
                    </p>
                  </div>
                  <form action={revokeAssistant}>
                    <input type="hidden" name="id" value={connection.id} />
                    <button type="submit" className={adminQuiet}>
                      Retirer l&apos;accès<span className="sr-only">, {connection.client}</span>
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-6 text-lg text-muted">Changer le mot de passe retire l&apos;accès à tous les assistants.</p>
        </>
      ) : (
        <p className="mt-10 rounded-md border border-line bg-white px-6 py-6 text-lg">
          L&apos;accès des assistants n&apos;est pas encore activé sur ce site.
        </p>
      )}
    </main>
  );
}
