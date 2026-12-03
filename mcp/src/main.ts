import express, {type NextFunction, type Request, type Response} from "express";
import {authorizationHandler} from "@modelcontextprotocol/sdk/server/auth/handlers/authorize.js";
import {metadataHandler} from "@modelcontextprotocol/sdk/server/auth/handlers/metadata.js";
import {clientRegistrationHandler} from "@modelcontextprotocol/sdk/server/auth/handlers/register.js";
import {revocationHandler} from "@modelcontextprotocol/sdk/server/auth/handlers/revoke.js";
import {tokenHandler} from "@modelcontextprotocol/sdk/server/auth/handlers/token.js";
import {requireBearerAuth} from "@modelcontextprotocol/sdk/server/auth/middleware/bearerAuth.js";
import {createOAuthMetadata} from "@modelcontextprotocol/sdk/server/auth/router.js";
import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import {StreamableHTTPServerTransport} from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {config} from "./config.js";
import {ensureTables, pool} from "./db.js";
import {receiveUpload, showUploadPage, uploadGate} from "./files.js";
import {showLogin, submitLogin} from "./login.js";
import {provider} from "./provider.js";
import {registerTools} from "./tools.js";

const instructions = `Tu modifies le site de Soléa Longevity au nom de son administrateur.

Le site présente un séjour préventif de 12 jours en Tunisie pour les personnes de 65 ans et plus, et les familles qui les accompagnent. Il est bilingue : français par défaut, anglais sous /en. Chaque texte existe dans les deux langues, dans les paramètres fr et en.

Organisation :
- Accueil : un haut de page (update_hero), puis six blocs dont l'ordre et la visibilité se règlent avec move_home_block et set_home_block_visibility : method (La méthode et les chiffres clés), poles (introduction et cartes des pôles), stay (le séjour), tunisia, trust (confiance, mesures et équipe), contact (texte et formulaire).
- Pôles : une fiche par pôle à l'adresse /poles/<slug>. get_pole, create_pole, update_pole, move_pole, delete_pole.
- Programme : la page /programme et ses jours. get_programme, update_programme_page, add_programme_day, update_programme_day.
- Textes communs (menu, pied de page, formulaire) : update_site_texts.
- Photos : un album. Une photo se place en mettant son identifiant dans un champ photoId (update_hero, update_team, update_pole...).
- Messages : les demandes reçues par le formulaire de contact. list_messages, read_message.

Règles :
- Commence par get_site_overview. Lis le contenu actuel (get_section, get_pole, get_programme) avant de le modifier.
- Toute modification est en ligne aussitôt : il n'y a pas de brouillon. Montre le texte proposé et demande l'accord de l'utilisateur avant de l'enregistrer, sauf s'il t'a dicté le texte exact.
- Quand tu changes un texte, propose aussi la version dans l'autre langue.
- N'invente jamais de prix, d'adresse, de chiffre médical, de témoignage ni de nom de personne. Demande-les à l'utilisateur.
- Dans les textes visibles, pas de tiret long ni de tiret moyen : utilise une virgule, un trait d'union ou une nouvelle phrase.
- N'utilise que des photos fournies par l'utilisateur, jamais d'image générée. Pour un fichier sur son appareil, crée un lien avec create_photo_upload_link ; pour un lien public, utilise import_photo_from_url. Ajoute un texte alternatif dans les deux langues avec update_photo_details.
- Demande confirmation avant toute suppression (pôle, jour, photo) et avant de masquer un bloc.
- Réponds dans la langue de l'utilisateur, simplement : il n'est pas technicien. Donne le lien de la page modifiée.`;

function buildServer() {
  const server = new McpServer(
    {name: "solea-longevity", title: "Soléa Longevity", version: "1.0.0", websiteUrl: config.siteUrl},
    {instructions},
  );
  registerTools(server);
  return server;
}

const base = config.publicUrl;
const resourceUrl = `${base}/mcp`;
const resourceMetadataUrl = `${base}/.well-known/oauth-protected-resource/mcp`;

// Built by hand so the issuer keeps no trailing slash: clients compare it to the discovery URL character by character.
const oauthMetadata = {...createOAuthMetadata({provider, issuerUrl: new URL(base), scopesSupported: [config.scope]}), issuer: base};
const resourceMetadata = {
  resource: resourceUrl,
  authorization_servers: [base],
  scopes_supported: [config.scope],
  resource_name: config.appName,
};

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");

// A person who opens the server address in a browser lands on the admin help page instead of a JSON error.
app.get(["/", "/mcp"], (req, res, next) => {
  if (!req.headers.authorization && (req.headers.accept ?? "").includes("text/html")) {
    res.redirect(302, `${config.siteUrl}/admin/assistant`);
    return;
  }
  next();
});

app.use("/.well-known/oauth-authorization-server", metadataHandler(oauthMetadata));
app.use("/.well-known/oauth-protected-resource/mcp", metadataHandler(resourceMetadata));
app.use("/.well-known/oauth-protected-resource", metadataHandler(resourceMetadata));
app.use("/authorize", authorizationHandler({provider}));
app.use("/token", tokenHandler({provider}));
// Secrets that never expire: an expired secret would cut a connection still in use after 30 days.
app.use("/register", clientRegistrationHandler({clientsStore: provider.clientsStore, clientSecretExpirySeconds: 0}));
app.use("/revoke", revocationHandler({provider}));

app.get("/sante", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({status: "ok"});
  } catch {
    res.status(503).json({status: "database unavailable"});
  }
});

app.get("/connexion", showLogin);
app.post("/connexion", express.urlencoded({extended: false, limit: "10kb"}), submitLogin);
app.get("/televersement/:token", showUploadPage);
app.post("/televersement/:token", uploadGate, express.raw({type: () => true, limit: config.maxUploadBytes + 1024}), receiveUpload);

const bearer = requireBearerAuth({verifier: provider, requiredScopes: [config.scope], resourceMetadataUrl});
const host = new URL(base).host;

app.post("/mcp", bearer, express.json({limit: "2mb"}), async (req: Request, res: Response) => {
  const server = buildServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
    enableDnsRebindingProtection: true,
    allowedHosts: [host, `localhost:${config.port}`, `127.0.0.1:${config.port}`],
    allowedOrigins: [base, "https://claude.ai"],
  });
  res.on("close", () => {
    void transport.close();
    void server.close();
  });
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
});

const statelessOnly = (_req: Request, res: Response) => {
  res.status(405).set("Allow", "POST").json({jsonrpc: "2.0", error: {code: -32000, message: "Méthode non prise en charge."}, id: null});
};
app.get("/mcp", bearer, statelessOnly);
app.delete("/mcp", bearer, statelessOnly);

app.use((error: Error & {status?: number; type?: string}, req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) return next(error);
  if (error.type === "entity.too.large") {
    res.status(413).json({message: "Cette photo dépasse 8 Mo."});
    return;
  }
  console.error(req.method, req.path, error);
  res.status(error.status ?? 500).json({message: "Erreur du serveur."});
});

await ensureTables();
app.listen(config.port, "0.0.0.0", () => {
  console.log(`MCP Soléa prêt sur ${base}/mcp (port ${config.port})`);
});
