# Deployment & Production Checklist

## Pre-Deployment (Before Going Live)

### Database Setup
- [ ] Neon PostgreSQL project created
- [ ] All migrations executed successfully
- [ ] RLS policies verified and working
- [ ] Indexes created for performance
- [ ] Backup procedures configured
- [ ] Database connection string tested

### Environment Variables
- [ ] All required .env variables set
- [ ] API keys secure and rotated
- [ ] SendGrid API key configured (if using email)
- [ ] No sensitive data in version control
- [ ] Production .env created separately

### Authentication
- [ ] Supabase Auth configured
- [ ] JWT tokens working correctly
- [ ] Session management tested
- [ ] Logout functionality verified
- [ ] Token refresh working

### OTP System
- [ ] OTP generation working
- [ ] OTP verification tested
- [ ] Email delivery tested (if configured)
- [ ] Expiry validation working
- [ ] Resend functionality tested

### Password Reset
- [ ] Multi-step flow tested end-to-end
- [ ] Email links working
- [ ] OTP verification working
- [ ] New password validation working
- [ ] User can login after reset

### Database Service
- [ ] All CRUD operations tested
- [ ] Error handling working
- [ ] RLS policies enforced
- [ ] Media upload tested
- [ ] Activity logging verified

### Frontend Testing
- [ ] No console errors
- [ ] Responsive design verified
- [ ] All forms validated
- [ ] Error messages displaying
- [ ] Loading states working
- [ ] Toast notifications working

### Security
- [ ] HTTPS configured
- [ ] CORS properly set up
- [ ] API endpoints secured
- [ ] Rate limiting configured
- [ ] SQL injection prevention
- [ ] XSS protection enabled
- [ ] CSRF tokens implemented

---

## Deployment Steps

### Step 1: Prepare Production Database
```bash
# 1. Create production Neon project
# 2. Run migrations on production
# 3. Verify all tables created
# 4. Set up backups
# 5. Configure connection pooling if needed
```

### Step 2: Configure Production Environment
```bash
# .env.production
VITE_SUPABASE_URL="production-url"
VITE_SUPABASE_PUBLISHABLE_KEY="production-key"
VITE_DATABASE_URL="production-database-url"
VITE_SENDGRID_API_KEY="production-sendgrid-key"
# ... other variables
```

### Step 3: Build Application
```bash
# Build optimized bundle
npm run build

# Verify build successful
ls dist/

# Test build locally
npm run preview
```

### Step 4: Security Review
```bash
# Check for vulnerabilities
npm audit

# Run security scan
npm run lint

# Check for sensitive data
grep -r "password\|secret\|key" src/
```

### Step 5: Performance Testing
```bash
# Lighthouse audit
# Load testing (100+ concurrent users)
# Database query optimization
# API response time checks
# Bundle size analysis
```

### Step 6: Deploy to Hosting

#### Option A: Vercel (Recommended)
```bash
npm install -g vercel
vercel login
vercel --prod
```

#### Option B: Netlify
```bash
npm run build
# Upload dist/ folder to Netlify
# Configure environment variables in Netlify
```

#### Option C: Docker
```bash
docker build -t legacyvault:latest .
docker push your-registry/legacyvault:latest
```

### Step 7: Post-Deployment Verification
- [ ] Application loads without errors
- [ ] Database connection working
- [ ] Authentication functioning
- [ ] Password reset flow working
- [ ] All pages accessible
- [ ] API endpoints responding
- [ ] Error pages displaying correctly

---

## Monitoring & Maintenance

### Daily
- [ ] Check error logs
- [ ] Monitor database performance
- [ ] Verify backups completed
- [ ] Check user activity

### Weekly
- [ ] Review security logs
- [ ] Analyze user analytics
- [ ] Test disaster recovery
- [ ] Update dependencies

### Monthly
- [ ] Security audit
- [ ] Performance review
- [ ] Backup verification
- [ ] Team sync on issues

---

## Environment Configuration

### Development (.env.local)
```env
VITE_SUPABASE_URL=https://dev.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=dev-key
VITE_DATABASE_URL=postgresql://dev-db
VITE_NEON_API_KEY=dev-api-key
```

### Staging (.env.staging)
```env
VITE_SUPABASE_URL=https://staging.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=staging-key
VITE_DATABASE_URL=postgresql://staging-db
VITE_NEON_API_KEY=staging-api-key
```

### Production (.env.production)
```env
VITE_SUPABASE_URL=https://prod.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=prod-key
VITE_DATABASE_URL=postgresql://prod-db
VITE_NEON_API_KEY=prod-api-key
```

---

## Backup & Recovery

### Automated Backups
```sql
-- Neon automatic backups
-- Set retention: 7 days minimum
-- Test restores monthly
```

### Manual Backup
```bash
# Backup database
pg_dump $VITE_DATABASE_URL > backup.sql

# Backup code
git tag production-v1.0.0
git push --tags
```

### Recovery Procedure
```bash
# 1. Stop application
# 2. Restore database from backup
psql $VITE_DATABASE_URL < backup.sql
# 3. Verify data integrity
# 4. Restart application
```

---

## Performance Optimization

### Frontend
- [ ] Enable gzip compression
- [ ] Minify CSS/JS
- [ ] Optimize images
- [ ] Lazy load components
- [ ] Code splitting enabled
- [ ] Cache headers configured

### Database
- [ ] Indexes optimized
- [ ] Queries optimized (EXPLAIN ANALYZE)
- [ ] Connection pooling configured
- [ ] Slow query logging enabled
- [ ] Statistics updated (ANALYZE)

### API
- [ ] Response caching implemented
- [ ] Rate limiting configured
- [ ] Request validation added
- [ ] Error handling improved
- [ ] Timeout configured

---

## Security Checklist

- [ ] HTTPS enabled everywhere
- [ ] SSL certificate valid
- [ ] Security headers set:
  - [ ] X-Frame-Options
  - [ ] X-Content-Type-Options
  - [ ] X-XSS-Protection
  - [ ] Strict-Transport-Security
- [ ] CORS properly configured
- [ ] API keys rotated
- [ ] Secrets not in code
- [ ] SQL injection prevention
- [ ] XSS protection enabled
- [ ] CSRF tokens working
- [ ] Rate limiting active
- [ ] Logging enabled
- [ ] Error messages sanitized

---

## Monitoring & Alerts

### Set Up Monitoring
```javascript
// Error tracking
Sentry.init({
  dsn: "your-sentry-dsn"
});

// Analytics
gtag.config('GA_MEASUREMENT_ID');

// Performance
new PerformanceObserver((list) => {
  // Track performance metrics
});
```

### Create Alerts For
- [ ] High error rate (>1% errors)
- [ ] Database connection failures
- [ ] API response time >5s
- [ ] Disk space low
- [ ] Memory usage high
- [ ] Failed backups
- [ ] Security incidents

---

## Database Maintenance

### Weekly Tasks
```sql
-- Analyze tables for query optimization
ANALYZE;

-- Reindex if needed
REINDEX TABLE wills;

-- Vacuum for cleanup
VACUUM ANALYZE;
```

### Monthly Tasks
```sql
-- Check for bloat
SELECT * FROM pg_stat_user_tables 
WHERE n_live_tup > 1000000;

-- Check for unused indexes
SELECT * FROM pg_stat_user_indexes 
WHERE idx_scan = 0;
```

---

## Rollback Procedure

If something goes wrong:

### Step 1: Identify Issue
```bash
# Check logs
tail -f logs/app.log

# Check database
psql $DATABASE_URL -c "SELECT * FROM activity_logs LIMIT 10;"
```

### Step 2: Rollback Code
```bash
# If deployed to Vercel/Netlify, click "Rollback"

# Or manually:
git checkout previous-working-commit
npm run build
vercel --prod
```

### Step 3: Rollback Database
```bash
# Restore from backup
pg_dump $DATABASE_URL > current-backup.sql
psql $DATABASE_URL < previous-backup.sql

# Verify
SELECT COUNT(*) FROM wills;
```

### Step 4: Communicate
- Notify users if needed
- Document what happened
- Plan fix for next deployment

---

## Launch Day Checklist

24 Hours Before:
- [ ] All tests passing
- [ ] Documentation updated
- [ ] Team notified
- [ ] Rollback plan ready
- [ ] Monitoring configured
- [ ] Backups verified

Day Of:
- [ ] Deploy to production
- [ ] Monitor closely (1 hour)
- [ ] Check all pages accessible
- [ ] Verify auth working
- [ ] Test database operations
- [ ] Monitor error rates
- [ ] Check performance metrics

Post-Launch (First Week):
- [ ] Monitor error logs daily
- [ ] Check user feedback
- [ ] Verify no data issues
- [ ] Monitor performance
- [ ] Check security logs
- [ ] Be ready to rollback if needed

---

## Post-Launch Monitoring (First Month)

### Daily
- [ ] Error rate <1%
- [ ] Response time <2s (avg)
- [ ] Database healthy
- [ ] No memory leaks
- [ ] Backups successful

### Weekly
- [ ] Review analytics
- [ ] Check slow queries
- [ ] Verify backups
- [ ] Update dependencies
- [ ] Security scan

### Monthly
- [ ] Performance review
- [ ] Security audit
- [ ] Cost analysis
- [ ] Team retrospective
- [ ] Plan improvements

---

## Critical Contacts & Procedures

### In Case of Emergency:

**Database Down**:
1. Check Neon status page
2. Restore from backup
3. Notify users
4. Contact Neon support

**Security Breach**:
1. Take site offline if needed
2. Review logs for damage
3. Change all API keys
4. Notify affected users
5. Post-incident review

**Data Loss**:
1. Stop all writes to database
2. Restore from latest backup
3. Verify data integrity
4. Inform users
5. Document incident

---

## Success Metrics

Track these post-launch:

- Error rate < 0.1%
- Uptime > 99.9%
- Response time < 2s
- User satisfaction > 4.5/5
- Failed transactions < 0.01%
- Database performance: Query time < 100ms (avg)
- No security incidents

---

**Last Updated**: January 20, 2026
**Version**: 1.0

Good luck with your launch! 🚀
