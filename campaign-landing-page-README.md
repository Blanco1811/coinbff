# Campaign Pages

This feature adds two main components:

1. A campaign list page that displays all active campaigns
2. Individual campaign landing pages that display all the information entered by users in the CampaignForm

## Features

### Campaign List Page
- Accessible at `/campaign`
- Displays all active campaigns in a grid layout
- Shows key information for each campaign:
  - Campaign name and short description
  - Financial goal and progress
  - End date
  - Campaign image
- Each campaign card uses its custom color palette
- Clicking on a campaign card takes the user to the individual campaign page

### Individual Campaign Pages
- Dynamic campaign landing page accessible at `/campaign/{campaign-name}`
- Displays all campaign information including:
  - Campaign name and description
  - Financial goal and progress
  - Campaign dates
  - Media (images and videos)
  - Recent donations
- Donation form for users to contribute to the campaign
- RTL support for Hebrew language
- Custom color palette based on user selection in the campaign form
- Responsive design for all device sizes

## How to Test

### Using the Test Data

1. Start the development server:
   ```
   npm run dev
   ```

2. Navigate to the campaign list page:
   ```
   http://localhost:3000/campaign
   ```

   This will load a list of pre-configured test campaigns.

3. Or navigate directly to the test campaign page:
   ```
   http://localhost:3000/campaign/test
   ```

   This will load a specific pre-configured test campaign with sample data.

### Using Real Campaign Data

1. Create a new campaign using the campaign form
2. Once the campaign is created, you can access its landing page at:
   ```
   http://localhost:3000/campaign/{campaign-name}
   ```
   
   Replace `{campaign-name}` with the actual name of your campaign.

## Implementation Details

- The campaign page is implemented as a dynamic route in Next.js
- The page fetches campaign data from the API based on the campaign name in the URL
- The color palette from the campaign form is applied to the page using CSS variables
- The layout is set to RTL for Hebrew language support
- The donation form allows users to make donations with various options based on the campaign settings

## Future Enhancements

- Add social sharing functionality
- Implement real payment processing
- Add campaign updates section
- Create campaign analytics dashboard
- Add email notifications for campaign creators and donors