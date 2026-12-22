# Full user journey in Chromium. Run `npm run build && npm run preview`, then `python3 scripts/e2e.py`.
import csv,io,re
from playwright.sync_api import sync_playwright
U='http://localhost:4173/#'; out=[]
def check(n,c): out.append(f"| {n} | {'PASS' if c else 'FAIL'} |")
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1280,'height':850}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:m.type=='error' and errs.append(m.text)); pg.on('dialog',lambda d:d.accept())
    go=lambda h:(pg.goto(U+h),pg.wait_for_timeout(350))
    btn=lambda n:pg.get_by_role('button',name=n,exact=isinstance(n,str)).click()
    box=lambda n,v:pg.get_by_role('textbox',name=n,exact=True).fill(v)
    sel=lambda n,v:pg.get_by_role('combobox',name=n,exact=True).select_option(v)
    seen=lambda t:pg.get_by_text(t).locator('visible=true').count()>0
    go('dashboard'); check('Empty dashboard shows "No data", no NaN',seen('No data') and 'NaN' not in pg.inner_text('body'))
    go('workspace'); btn('Submit annotation'); check('Invalid annotation rejected',seen('Choose a label.'))
    pg.get_by_role('radio',name='Safe').check(); box('Explanation','An ordinary community notice.'); sel('Confidence','High'); btn('Submit annotation'); check('Submit annotation',seen('Annotation submitted.'))
    box('Explanation','An ordinary library opening notice.'); btn('Update annotation'); check('Edit submitted annotation',seen('Annotation updated.'))
    btn('Update annotation'); check('Unchanged resubmission blocked',seen('No changes to save.'))
    go('qa'); btn(re.compile('AN-001'))
    btn('Reject'); check('Rejection without feedback blocked',seen('Add feedback'))
    for name,msg in [('Approve','Approved'),('Reject','Rejected'),('Request clarification','Clarification requested')]:
        pg.get_by_role('textbox',name=re.compile('QA feedback')).fill('Demonstration QA note.'); btn(name); check(f'QA: {name}',seen(f'AN-001: {msg}.'))
    sel('Filter by QA status','all'); btn(re.compile('AN-001')); pg.screenshot(path='docs/screenshots/qa-review.png',full_page=True)
    go('lab')
    def review(who,label):
        box('Reviewer name',who); sel('Reviewer label',label); sel('Reviewer confidence','Medium'); box('Reviewer explanation','Demonstration reasoning for this label.')
    review('Reviewer One','Safe'); btn('Save Reviewer A and hide'); review('Reviewer Two','Spam'); btn('Compare decisions'); check('Two-reviewer comparison',seen('AN-001: Disagreement'))
    sel('Disagreement reason','Unclear guideline'); sel('Guideline to clarify','Spam'); box('Suggested clarification','State when a public notice counts as promotion.'); btn('Save analysis'); check('Reason and clarification saved',seen('Analysis saved.'))
    review('Reviewer One','Safe'); btn('Save Reviewer A and hide'); review('Reviewer Two','Safe'); btn('Compare decisions'); check('Duplicate comparison blocked',seen('already compared'))
    btn('Cancel comparison'); check('Cancel comparison',seen('Comparison cancelled.'))
    pg.reload(); pg.wait_for_timeout(400); check('Comparison persists after refresh',seen('AN-001: Disagreement'))
    go('dashboard'); pg.wait_for_selector('.recharts-bar-rectangle'); check('Analytics charts render from records',seen('100% (1 of 1)'))
    sel('Analytics category','Threat'); check('Filter shows empty state',seen('No records match. Clear')); btn('Clear filters'); check('Clear filters restores data',seen('100% (1 of 1)'))
    go('export')
    for name,n in [('annotations',1),('qa-history',3),('comparisons',1),('analytics-summary',11)]:
        with pg.expect_download() as d: btn('Download '+name)
        rows=list(csv.DictReader(io.StringIO(open(d.value.path(),encoding='utf-8-sig').read())))
        check(f'CSV {name}: {n} rows',len(rows)==n)
    for w,h in [(1280,850),(768,1000),(390,844)]:
        pg.set_viewport_size({'width':w,'height':h})
        for theme in ['light','dark']:
            go('dashboard')
            if pg.evaluate("document.documentElement.classList.contains('dark')")!=(theme=='dark'): btn('Toggle theme')
            bad=[]
            for s in ['dashboard','workspace','guidelines','qa','lab','export','about']:
                go(s)
                if s=='dashboard': pg.wait_for_selector('.recharts-bar-rectangle')
                if pg.evaluate('document.documentElement.scrollWidth>innerWidth'): bad.append(s)
                pg.screenshot(path=f'docs/screenshots/{s}-{w}-{theme}.png',full_page=True)
            check(f'No sideways scroll, 7 sections, {w}px {theme}',not bad)
    go('qa'); pg.reload(); pg.wait_for_timeout(300); check('Deep link survives refresh',pg.get_by_role('heading',name='Quality assurance').is_visible())
    go('dashboard'); btn('Reset demo'); check('Reset clears data and confirms',seen('Demo data reset.') and seen('0 of 30 submitted'))
    pg.evaluate("localStorage.setItem('annota:annotations','{bad')"); pg.reload(); pg.wait_for_timeout(400); check('Corrupted storage shows a warning',seen('could not be read'))
    check('No page or console errors',not errs); b.close()
open('TESTING.md','w').write('# Testing report\n\n## Browser journey (Chromium, production preview)\n| Check | Result |\n|---|---|\n'+'\n'.join(out)+'\n')
print('\n'.join(x for x in out if 'FAIL' in x) or f'all {len(out)} pass', errs[:3])
