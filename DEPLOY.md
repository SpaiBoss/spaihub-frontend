# Deploy

Production (Render) builds **this repo**: `SpaiBoss/spaihub-frontend`.

Commit and push from **`frontend/`** only — not the parent `SpaiHub` folder.

```powershell
git add -A
git commit -m "your message"
git pull --rebase origin main
git push origin main
```

Or from workspace root: `scripts\push-render-deploy.ps1 -Message "..."`