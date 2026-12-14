import {browserTest,screen,ready} from './browser.mjs'
import {chapters} from '../src/chapters.js'
const {page,browser}=await browserTest()
try{
 for(const view of [{width:1366,height:768},{width:390,height:844}]){
  await page.setViewportSize(view)
  for(const [i,c] of chapters.entries()){
    await page.locator('#photo').click()
    await page.locator('.thumb').nth(i).click()
    await ready(page)
    const name=(view.width>1000?'desktop-':'mobile-')+c.id
    await screen(page,name)
    if(view.width>1000){
      await page.click('#model')
      await screen(page,'model-'+c.id)
    }
    console.log(name)
  }
 }
}finally{await browser.close()}
