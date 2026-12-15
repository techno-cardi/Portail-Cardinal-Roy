const {test,expect}=require('@playwright/test');
for(const view of ['week','day']) test("P1 seule un jour fermé, "+view,async({page})=>{
  const d='2026-12-18';
  const calendar=[['2026-09-10',2],['2026-09-11',3],[d,null],['2027-01-06',4],['2027-01-07',5]].map(([plan_date,cycle_day])=>({plan_date,cycle_day,day_kind:cycle_day?'school':'off',label:cycle_day?'':'Jour 3, P1 seulement'}));
  await page.clock.setFixedTime(new Date('2026-12-18T13:00:00Z'));
  await page.addInitScript(view=>{localStorage.setItem('cr-planner-access-v1','test');localStorage.setItem('cr-planner-view-v1',view)},view);
  await page.route('**/functions/v1/**',route=>route.fulfill({json:{calendar,notes:[{plan_date:d,period_key:'p1',body:'Période de Noël'},{plan_date:d,period_key:'p3',body:'Test masqué'}]}}));
  await page.goto('/agendakevin/');
  const one=page.locator('[data-note-cell="'+d+':p1"]'),three=page.locator('[data-note-cell="'+d+':p3"]');
  await expect(one).toContainText('Période de Noël');
  await expect(one.locator('.course-strip')).toContainText('#9');
  await expect(three.locator('.block-editor')).toHaveCount(0);
  await expect(three.locator('.course-strip')).not.toContainText('FRA');
  const results=await page.evaluate(async(d)=>{
    const m=window.CRPlannerCourseMeta, a='FRA3SE-31',b='FRA3SE-32';
    return [m.courseAt(d,'p1'),m.courseAt(d,'p3'),m.courseNumber(b,d),m.courseNumber(b,'2027-01-06'),m.courseNumber(a,'2027-01-07'),(await m.previousCourse(a,'2027-01-07')).date,(await m.nextCourse(b,'2026-09-11')).date, m.specialPeriod({plan_date:'2026-12-21',label:'Jour 3, P1 seulement',day_kind:'off'},'p1')];
  },d);
  expect(results).toEqual(['FRA3SE-31','',null,8,10,d,'2027-01-06','']);
});