# Add Hire a Driver

## What will change
- Add **Hire a Driver** to the public service listings and booking choices.
- Let customers choose a booking duration in hours, with a firm minimum of 2 hours.
- Add each request to the staff dashboard so it can be approved and later marked finished like other bookings.
- Show the requested hours in order details and use an appropriate completion message.

## Technical details
- Reuse the current booking form, order dashboard, and customer message builders.
- Store the requested duration in a dedicated nullable booking field; enforce the 2-hour minimum in both the form validation and public booking function.
- Add focused tests for the minimum duration and saved order details, then verify the affected booking and admin flows.
