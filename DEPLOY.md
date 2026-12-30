# STRIKE on a VPS

The public site runs on React. Caddy serves the production files, provisions HTTPS and forwards WordPress requests. PHP and MariaDB stay inside the Docker network. A WordPress must-use plugin provides the editor and read-only portfolio API. The browser receives public content only.

## First installation

Use a Linux VPS with Docker Engine, Docker Compose v2.20 or newer, Bash and OpenSSL. Point a domain’s A record at the server. Only add an AAAA record if the VPS also accepts IPv6 traffic. Make TCP ports 80 and 443 available to Caddy. The included setup assumes a dedicated domain and free ports. If you already have a reverse proxy on those ports, adapt its routing before starting this stack.

Transfer `strike-vps.tar.gz` to the VPS. From the directory containing that file, extract it and run the installer with your real domain and private administrator email.

```sh
mkdir -p strike
tar -xzf strike-vps.tar.gz -C strike
cd strike
./deploy.sh portfolio.example.com admin@example.com
```

If you copied the source directory instead, run the last command at its root. Keep the hostname free of protocols, ports and paths. The installer builds the frontend, starts MariaDB and WordPress, creates the administrator, checks the endpoint and then starts Caddy. The first certificate request can take a little time.

The installer generates the private `.env` file once. Read `ADMIN_USER` and `ADMIN_PASSWORD` there in a private terminal. Sign in at `https://your-domain/wp-admin/` and change the initial password under Users → Profile. Subsequent runs preserve the database and the current WordPress password. Keep the file private and out of version control. The admin email is separate from the public contact email. Configure a WordPress mail transport if you need email recovery on the VPS.

## Edit the portfolio

- **STRIKE** manages the identity, About, contact details, social profiles and résumé. The GitHub field starts at https://github.com/sachitdhakal.
- **Projects** accepts the project name as its title, optional image, stack, links and eight case-study fields. Leave sections blank to omit them.
- **Experience** accepts a role or milestone as its title. Set the kind, organization, dates, responsibilities and achievements.
- **Media** provides URLs for images and PDFs. Paste the full HTTPS file URL into the corresponding field.
- Publish each entry. Only published, non-password-protected items are included. Lower Order values appear first. Refresh the portfolio after editing. Content changes require no frontend rebuild.

The deployed build requests `/api/portfolio` when the page loads. Caddy routes this to the WordPress endpoint `/?rest_route=/strike/v1/portfolio`, independent of permalink settings. Keep the default plain WordPress permalink setting. A failed request uses the last valid public copy in that visitor’s browser, then the local configuration if no copy exists. The default local Bun build uses only `src/data/portfolio.ts`. Set `VITE_PORTFOLIO_API` at build time to enable a CMS in another environment.

## Checks and maintenance

```sh
docker compose ps
docker compose logs --tail=80 web wordpress db
curl -fsS https://portfolio.example.com/api/portfolio
```

Verify that the JSON contains your public profile and that a direct visit to `/projects` loads the gallery. For an update, back up the site, extract the new archive into the same directory, keep the original `.env`, and run `./deploy.sh` again. The WordPress files and uploads, MariaDB data and Caddy files are persistent volumes. Apply WordPress core updates from its dashboard. To refresh the container images, use `docker compose pull db wordpress` and `docker compose build --pull web` before redeploying.

For a backup, pause editorial changes and run the following from the project directory. Store these files and a protected copy of `.env` off the VPS.

```sh
umask 077
docker compose exec -T db sh -c 'exec mariadb-dump --single-transaction -u"$MARIADB_USER" -p"$MARIADB_PASSWORD" "$MARIADB_DATABASE"' > ../strike.sql
docker compose exec -T wordpress tar -czf - -C /var/www/html wp-content > ../strike-content.tar.gz
```

Use `docker compose stop` to pause the site. Avoid `docker compose down -v` unless you intend to erase the stored site data.
