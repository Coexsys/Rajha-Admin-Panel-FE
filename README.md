<b>Subscription Trial Expiry Logic (Updated)</b><br><br>

<b>Trial Status Handling:</b><br><br>

<b>If trial_remaining_days > 1</b><br>
- Allow the user to <b>login</b> normally.<br>
- Show <b>"UPGRADE"</b> button on the dashboard.<br><br>

<b>If trial_remaining_days == 1</b><br>
- <b>If credit card exists:</b><br>
&nbsp;&nbsp;&nbsp;&nbsp;- Allow login and show <b>"UPGRADE"</b> button in the dashboard.<br>
- <b>If credit card does not exist:</b><br>
&nbsp;&nbsp;&nbsp;&nbsp;- Show message on <b>login page</b>:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<i>"You have 1 day remaining in your trial. Please UPDATE CARD DETAILS to continue our service."</i><br>
&nbsp;&nbsp;&nbsp;&nbsp;- On clicking <b>UPDATE CARD DETAILS</b>, redirect to hosted payment page.<br><br>

<b>If trial_remaining_days == 0</b><br>
- Show message on <b>login page</b>:<br>
&nbsp;&nbsp;&nbsp;&nbsp;<i>"This subscription cannot be updated as it is scheduled to renew today."</i><br><br>

<b>If subscription_status == "trial_expired"</b><br>
- Show message on <b>login page</b>:<br>
&nbsp;&nbsp;&nbsp;&nbsp;<i>"Your Subscription had been Trial Expired. Please UPDATE CARD DETAILS to continue our service."</i><br>
- On clicking <b>UPDATE CARD DETAILS</b>, redirect to hosted payment page.<br><br>

<b>Reactivation Flow:</b><br><br>
- After updating credit card details:<br>
&nbsp;&nbsp;&nbsp;&nbsp;- Subscription is reactivated to <b>LIVE</b>.<br>
&nbsp;&nbsp;&nbsp;&nbsp;- User is redirected to their <b>dashboard</b> to continue using <b>Coexys Project Cloud</b>.<br>
