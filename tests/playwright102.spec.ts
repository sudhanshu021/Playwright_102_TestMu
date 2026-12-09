import test, { expect } from '../lambdatest-setup';

test('Simple Form Demo displays the entered message', async ({ page }) => {
  await page.goto('https://www.testmuai.com/selenium-playground/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('link', { name: 'Simple Form Demo' }).click();
  
  await expect(page).toHaveURL(/simple-form-demo/);
  
  const message = process.env.TEST_MESSAGE || 'Welcome to TestMu AI';
  await page.getByRole('textbox', { name: 'Please enter your Message' }).fill(message);
  await page.waitForTimeout(500); // Give the demo time to process the filled message before clicking.
  await page.getByRole('button', { name: 'Get Checked Value' }).click();
  await expect(page.locator('#message')).toHaveText(message);
  });


 
 test('Drag and Drop Sliders moves Default value 15 to 95', async ({ page }) => {
  await page.goto('https://www.testmuai.com/selenium-playground/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('link', { name: 'Drag & Drop Sliders' }).click();
  
  const sliderCard = page.getByRole('heading', { name: 'Default value 15' }).locator('..');
  const slider = sliderCard.getByRole('slider');
  const rangeValue = sliderCard.getByRole('status');
  
  const sliderBox = await slider.boundingBox();
  if (!sliderBox) throw new Error('Slider bounding box not found');
  
  const currentThumbX = sliderBox.x + sliderBox.width * (15 - 1) / (100 - 1);
  const targetThumbX = sliderBox.x + sliderBox.width * (95 - 1) / (100 - 1);
  await page.mouse.move(currentThumbX, sliderBox.y + sliderBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(targetThumbX, sliderBox.y + sliderBox.height / 2, { steps: 10 });
  await page.mouse.up();
  
  await slider.press('End');
  for (let i = 0; i < 5; i += 1) {
    await slider.press('ArrowLeft');
    }
    
    await expect(rangeValue).toHaveText('95');
    });
    

   
test('Input Form Submit validates empty and successfully submitted forms', async ({ page }) => {
  await page.goto('https://www.testmuai.com/selenium-playground/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('link', { name: 'Input Form Submit' }).click();
  await page.waitForTimeout(500); // Allow the form page's submit handler to initialize after navigation.

  const submitButton = page.getByRole('button', { name: 'Submit' });
  await submitButton.click();

  const firstRequiredField = page.locator('input[name="name"]');
  const validationMessage = await firstRequiredField.evaluate((field: HTMLInputElement) => field.validationMessage);
  expect(validationMessage).toMatch(/Please fill (?:in|out) (?:(?:the|this) )?fields?/i);

  await page.locator('input[name="name"]').fill('John Doe');
  await page.locator('#inputEmail4').fill('john.doe@example.com');
  await page.locator('input[name="password"]').fill('Test@1234');
  await page.locator('input[name="company"]').fill('TestMu AI');
  await page.locator('input[name="website"]').fill('https://www.testmuai.com');
  await page.locator('select[name="country"]').selectOption({ label: 'United States' });
  await page.locator('input[name="city"]').fill('San Francisco');
  await page.locator('input[name="address_line1"]').fill('1 Test Street');
  await page.locator('input[name="address_line2"]').fill('Suite 100');
  await page.locator('#inputState').fill('California');
  await page.locator('input[name="zip"]').fill('94105');

  await page.waitForTimeout(100); // Let the demo process the completed fields before submission.
  await submitButton.click();

  await expect(page.getByText('Thanks for contacting us, we will get back to you shortly.', { exact: true }))
    .toBeVisible();
});