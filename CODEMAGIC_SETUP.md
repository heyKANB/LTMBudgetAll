# Codemagic CI/CD Setup Guide

This guide will help you configure Codemagic for building and deploying **Let's Talk Budgets** app.

## Quick Start

1. **Sign up for Codemagic**
   - Go to [codemagic.io](https://codemagic.io/start/)
   - Sign in with your Git provider (GitHub/GitLab/Bitbucket)

2. **Add Your App**
   - Click "Add application"
   - Select your repository
   - Codemagic will detect `codemagic.yaml` automatically

3. **Configure Environment Variables**
   - Go to **Team settings** → **Environment variables**
   - Add the following encrypted variables

## Workflows Available

### 1. **Production Web Build** (`web-app-production`)
- **Triggers**: Push to `main` branch
- **Actions**: 
  - Installs dependencies
  - Builds production bundle
  - Verifies build output
- **Artifacts**: `dist/public/**`

### 2. **Development Build & Test** (`web-app-development`)
- **Triggers**: Pull requests to any branch
- **Actions**:
  - Type checking with TypeScript
  - Build verification
- **Artifacts**: `dist/public/**`

### 3. **Firebase Hosting Deployment** (`pwa-deploy-firebase`)
- **Triggers**: Git tags matching `v*.*.*` (e.g., `v1.0.0`)
- **Actions**:
  - Builds production bundle
  - Deploys to Firebase Hosting
- **Requirements**: Firebase credentials (see below)

### 4. **Codemagic Static Pages** (`pwa-deploy-static`)
- **Triggers**: Push to `release/*` branches
- **Actions**:
  - Builds and deploys to Codemagic's static hosting
- **Free hosting**: No external service needed!

## Environment Variables Setup

### For Firebase Deployment

1. **Get Firebase Token**
   ```bash
   npm install -g firebase-tools
   firebase login:ci
   ```
   Copy the token that appears

2. **In Codemagic UI**, add these variables:
   - `FIREBASE_TOKEN`: The token from step 1 (encrypted)
   - `FIREBASE_PROJECT_ID`: Your Firebase project ID

3. **Create Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project
   - Update `.firebaserc` with your project ID

### For Email Notifications

In `codemagic.yaml`, update:
```yaml
email:
  recipients:
    - your-email@example.com  # Replace with your email
```

### For Slack Notifications (Optional)

1. In Codemagic UI, go to **Team settings** → **Integrations** → **Slack**
2. Connect your Slack workspace
3. Update the channel in `codemagic.yaml`:
   ```yaml
   slack:
     channel: '#deployments'  # Your channel name
   ```

## Database Configuration

For production deployments, you'll need to configure database access:

1. **In Codemagic**, add environment variables:
   - `DATABASE_URL`: Your production PostgreSQL connection string
   - `SESSION_SECRET`: A secure random string for sessions

2. **Update your workflow** to include database setup:
   ```yaml
   scripts:
     - name: Run database migrations
       script: |
         npm run db:push
   ```

## Deployment Workflow

### Option 1: Firebase Hosting (Recommended)

1. Create a Git tag to trigger deployment:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

2. Codemagic will automatically:
   - Build your app
   - Deploy to Firebase Hosting
   - Send notifications

### Option 2: Codemagic Static Pages (Easiest)

1. Push to a release branch:
   ```bash
   git checkout -b release/v1.0.0
   git push origin release/v1.0.0
   ```

2. Access your deployed app at:
   `https://[build-id].codemagic.app`

### Option 3: Manual Deployment

Download artifacts from any build and deploy manually to:
- Netlify
- Vercel
- AWS S3
- Your own server

## Build Badge

Add a build status badge to your README:

```markdown
[![Codemagic build status](https://api.codemagic.io/apps/<APP_ID>/status_badge.svg)](https://codemagic.io/apps/<APP_ID>/latest_build)
```

Get your `<APP_ID>` from the Codemagic app settings.

## Troubleshooting

### Build Fails: "Module not found"
- Make sure `npm ci` runs before build
- Check that all dependencies are in `package.json`

### Build Fails: "dist/public not found"
- Verify `npm run build` completes successfully
- Check Vite configuration in `vite.config.ts`

### Firebase Deploy Fails
- Verify `FIREBASE_TOKEN` is set correctly
- Ensure Firebase project exists and is configured
- Check that `firebase.json` points to correct directory

## Advanced Configuration

### Adding iOS/Android Builds (Future)

If you convert to a hybrid app (Capacitor/React Native):

1. Add iOS workflow:
   ```yaml
   ios-workflow:
     name: iOS App Build
     instance_type: mac_mini_m2
     # ... iOS configuration
   ```

2. Add Android workflow:
   ```yaml
   android-workflow:
     name: Android App Build
     instance_type: linux_x2
     # ... Android configuration
   ```

See [Codemagic iOS docs](https://docs.codemagic.io/yaml-quick-start/building-a-native-ios-app/) and [Android docs](https://docs.codemagic.io/yaml-quick-start/building-a-native-android-app/) for details.

## Resources

- [Codemagic Documentation](https://docs.codemagic.io/)
- [Firebase Hosting Guide](https://docs.codemagic.io/yaml-publishing/firebase-hosting/)
- [Codemagic YAML Reference](https://docs.codemagic.io/yaml-basic-configuration/yaml-getting-started/)
- [Sample Projects](https://github.com/codemagic-ci-cd/codemagic-sample-projects)

## Support

For issues or questions:
- [Codemagic Community](https://github.com/codemagic-ci-cd/codemagic-docs/discussions)
- [Codemagic Slack](https://slack.codemagic.io/)
