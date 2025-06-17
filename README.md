<b>UI Updates for Plan Selection and Trial Activation Form</b><br><br>

<b>Changes Implemented:</b><br><br>

<b>1. Plan Title Update</b><br>
- Removed "$120.00" from the plan display.<br>
- Updated text to:<br>
&nbsp;&nbsp;&nbsp;&nbsp;<i>$10.00 Priced at Per user / month, Billed Yearly</i><br>
- Changed plan name from <b>"PM-YEARLY"</b> to a more meaningful label:<br>
&nbsp;&nbsp;&nbsp;&nbsp;<i>"Project Cloud - Yearly Subscription"</i><br>
&nbsp;&nbsp;&nbsp;&nbsp;(<i>Change applied via Zoho test server plan settings</i>)<br><br>

<b>2. License Requirement Text Update</b><br>
- Rephrased the line:<br>
&nbsp;&nbsp;&nbsp;&nbsp;<i>"Minimum 5 licenses required."</i><br>
- To:<br>
&nbsp;&nbsp;&nbsp;&nbsp;<i>"Minimum 5 licenses required at the time of upgrade."</i><br><br>

<b>3. License Input Field Logic</b><br>
- <b>Removed</b> the visible line about minimum license count (field level).<br>
- <b>Kept</b> license input for pricing purposes only.<br>
- Ensured that minimum license validation will only apply <b>during upgrade</b> phase, not during trial.<br><br>

<b>4. Price Calculation Display</b><br>
- Updated price label to reflect dynamic total based on license count.<br>
- Total Price is calculated as:<br>
&nbsp;&nbsp;&nbsp;&nbsp;<code>total_price = number_of_licenses * 10 * 12</code><br>
- Example: 5 licenses × $10/month × 12 months = <b>$600.00</b><br><br>

<b>5. Activate Button Styling</b><br>
- Updated "Activate Trial" button text to be displayed in <b><i>bold white font</i></b> for better visibility.<br>
- Button label remains: <b>ACTIVATE TRIAL</b><br><br>

<b>Summary:</b><br>
- Clearer pricing display.<br>
- Better plan naming.<br>
- Improved UX by applying minimum license rule only where relevant.<br>
- Cleaner and more user-friendly call to action.<br>
