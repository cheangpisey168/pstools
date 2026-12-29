# មគ្គុទ្ទេសក៍ដំឡើង និងផ្សព្វផ្សាយ ProTools Studio V2.0 (GitHub + Cloudflare Pages ឥតគិតថ្លៃ)

មគ្គុទ្ទេសក៍លម្អិតជាភាសាខ្មែរសម្រាប់ការដំឡើងលើ Windows ការរត់សាកល្បង និងការភ្ជាប់ **GitHub + Cloudflare Pages Free** ដោយ **មិនចាំបាច់ចំណាយប្រាក់ប្រចាំខែ ($0/ខែ)**។

---

## ១. ដំឡើងកម្មវិធីចាំបាច់លើ Windows
1. **Node.js (ជំនាន់ 20 ឬ 22 LTS):** ទាញយក និងដំឡើងពី `https://nodejs.org/`។
   - ពិនិត្យក្នុង PowerShell៖ `node -v` និង `npm -v`
2. **Git for Windows:** ទាញយកពី `https://git-scm.com/download/win`។
   - ពិនិត្យ៖ `git --version`
3. **Visual Studio Code (VS Code):** ទាញយកពី `https://code.visualstudio.com/`។

---

## ២. បើកគម្រោងក្នុង VS Code
1. បើក VS Code → ចុច **File → Open Folder...** → ជ្រើសរើសថត `D:\1.My Future\CV`។
2. បើក Terminal ខាងក្នុង VS Code ដោយចុច **Ctrl + `** (ឬ **Terminal → New Terminal** )។
3. ពិនិត្យសាខា Git បច្ចុប្បន្ន៖
   ```powershell
   git branch --show-current
   ```

---

## ៣. ដំឡើងកញ្ចប់ Dependencies
រត់ពាក្យបញ្ជាខាងក្រោមក្នុង Terminal នៃថតគម្រោង៖
```powershell
npm install
```

---

## ៤. រត់សាកល្បងក្នុងកុំព្យូទ័រផ្ទាល់ (Local Development)
```powershell
npm run dev
```
បន្ទាប់មកបើកកម្មវិធីរុករកទៅកាន់៖
- ភាសាអង់គ្លេស៖ `http://localhost:4321/en/`
- ភាសាខ្មែរ៖ `http://localhost:4321/km/`
- ឧបករណ៍បង្កើត CV៖ `http://localhost:4321/en/tools/cv-builder/`

*(ចុច `Ctrl + C` ក្នុង Terminal ដើម្បីបញ្ឈប់)*

---

## ៥. បង្កើតឯកសារផលិតកម្ម (Production Static Build)
មុនពេលផ្សព្វផ្សាយ សូមពិនិត្យកូដ និងបង្កើតថត `dist/`៖
```powershell
npm run check
npm run lint
npm run test
npm run build
```
លទ្ធផលគេហទំព័រ Static ទាំងអស់នឹងត្រូវបង្កើតក្នុងថត `dist/` (មិនចាំបាច់មាន Node.js server រត់ជាប់ឡើយ)។

---

## ៦. សាកល្បងកំណែផលិតកម្មលើម៉ាស៊ីនផ្ទាល់ (Preview Production Locally)
```powershell
npm run preview
```
បើក `http://localhost:4321/en/` និង `http://localhost:4321/km/` ដើម្បីផ្ទៀងផ្ទាត់មុនបញ្ជូនទៅ GitHub ឬរត់តេស្តស្វ័យប្រវត្តិ៖
```powershell
npm run test:e2e
```

---

## ៧. បង្កើត Repository លើ GitHub (ឥតគិតថ្លៃ)
1. ចូលគណនី `https://github.com/` (បង្កើតគណនីឥតគិតថ្លៃប្រសិនបើមិនទាន់មាន)។
2. ចុច **New Repository** → ដាក់ឈ្មោះ (ឧ. `protools-studio`)។
3. អាចជ្រើស **Public** ឬ **Private** (Cloudflare Pages គាំទ្រទាំងពីរដោយឥតគិតថ្លៃ)។
4. **កុំធីក** Add README / `.gitignore` (ព្រោះគម្រោងមានរួចហើយ) → ចុច **Create repository**។

---

## ៨. បញ្ជូនកូដទៅ GitHub (Push Project)
នៅពេលអ្នកពេញចិត្តនឹងការផ្លាស់ប្តូរលើសាខា `feature/protools-v2-migration` សូមបញ្ចូលវាទៅ `main` រួច push៖
```powershell
git checkout main
git merge feature/protools-v2-migration
git remote add origin https://github.com/<USERNAME-របស់អ្នក>/<REPO-របស់អ្នក>.git
git push -u origin main
```
*(សូមពិនិត្យ `git status` ដើម្បីប្រាកដថា `_private_backup/` មិនត្រូវបាន push — វាត្រូវបានបិទក្នុង `.gitignore` រួចហើយ)*

---

## ៩. ភ្ជាប់ Cloudflare Pages ជាមួយ GitHub (ឥតគិតថ្លៃ $0)
1. ចូល `https://dash.cloudflare.com/` (ចុះឈ្មោះឥតគិតថ្លៃ មិនចាំបាច់បញ្ចូលកាតធនាគារ)។
2. ទៅកាន់ **Workers & Pages → Create → Pages → Import an existing Git repository**។
3. ភ្ជាប់គណនី GitHub រួចជ្រើសរើស Repository `protools-studio`។
4. កំណត់ Build Settings ឱ្យត្រូវតាមគម្រោង៖
   - **Project name:** `protools-studio` (ឬឈ្មោះដែលអ្នកចង់បាន)
   - **Production branch:** `main`
   - **Framework preset:** `Astro`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
5. ក្នុងផ្នែក **Environment variables** (ជាជម្រើស) បន្ថែម៖
   - `NODE_VERSION` = `22`
   - `PUBLIC_SITE_URL` = `https://<project-name>.pages.dev`
6. ចុច **Save and Deploy**។

---

## ១០. កំណត់ការផ្សព្វផ្សាយដោយស្វ័យប្រវត្តិ (Automatic Deployment)
បន្ទាប់ពីភ្ជាប់ GitHub រួច៖
- រាល់ពេល `git push origin main` → Cloudflare Pages នឹង Build និងអាប់ដេតគេហទំព័រផ្លូវការដោយស្វ័យប្រវត្តិ។
- សាខាផ្សេងៗដូចជា `develop` ឬ `feature/*` នឹងបង្កើតតំណ **Preview URL** ដោយស្វ័យប្រវត្តិសម្រាប់សាកល្បង (ហើយប្រព័ន្ធការពារ AdSense បិទ Ads លើ Preview URLs ដោយស្វ័យប្រវត្តិ)។
- ប្រសិនបើ Build ណាមួយមានកំហុស Cloudflare Pages **មិនជំនួស** គេហទំព័រដែលកំពុងដំណើរការល្អឡើយ។

---

## ១១. ប្រើប្រាស់អាសយដ្ឋាន `pages.dev` ដោយឥតគិតថ្លៃ
បន្ទាប់ពី Deploy ជោគជ័យ អ្នកនឹងទទួលបានតំណ HTTPS ឥតគិតថ្លៃភ្លាមៗ ដូចជា៖
`https://<project-name>.pages.dev/en/` និង `https://<project-name>.pages.dev/km/`

*(ចំណាំ៖ ផែនការឥតគិតថ្លៃរបស់ Cloudflare Pages មានលក្ខខណ្ឌកំណត់ការប្រើប្រាស់តាមគោលការណ៍ Cloudflare — មិនគួរសន្មតថាគ្មានដែនកំណត់ជារៀងរហូតទេ)*

---

## ១២. របៀបអាប់ដេតគេហទំព័រនៅពេលក្រោយ
```powershell
git add .
git commit -m "Describe your update"
git push origin main
```
Cloudflare Pages នឹង Build និងអាប់ដេតគេហទំព័រដោយស្វ័យប្រវត្តិក្នុងរយៈពេលប្រហែល ១ នាទី។

---

## ១៣. របៀបត្រឡប់ក្រោយវិញ (Rollback Deployment)
- **លើ Cloudflare Pages:** ចូលគម្រោង → **Deployments** → ជ្រើសកំណែចាស់ដែលដើរល្អ → ចុច **... → Rollback to this deployment**។
- **លើកុំព្យូទ័រ (Git):**
  ```powershell
  git checkout checkpoint/v1-before-astro-migration
  ```

---

## ១៤. របៀបភ្ជាប់ Domain ផ្ទាល់ខ្លួននាពេលអនាគត (Custom Domain)
1. ទិញ Domain (ឧ. `yourdomain.com` តាម Cloudflare Registrar ឬក្រុមហ៊ុនដទៃ)។
2. ក្នុង Cloudflare Pages → **Custom domains → Set up a custom domain** → វាយឈ្មោះ Domain របស់អ្នក ហើយធ្វើតាមការណែនាំ DNS។
3. កែ `PUBLIC_SITE_URL=https://yourdomain.com` ក្នុង **Settings → Environment variables** រួច Retry deployment ដើម្បីឱ្យ `canonical`, `hreflang`, និង `sitemap-index.xml` ប្រើ Domain ថ្មី។
