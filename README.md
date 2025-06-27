<h2>Trial and Subscription Message Behavior</h2>

<p>This section describes how messages should be shown to users based on their subscription status and credit card status.</p>

<h3>🟡 Trial Period (No Credit Card Entered)</h3>
<p>
  <strong>Condition:</strong> <code>profile.is_trial === true</code> and <code>profile.hasCard === false</code><br />
  <strong>Message:</strong><br />
  <em>You are in a trial period, click the Upgrade button to purchase a license</em>
</p>

<h3>🟢 Trial Period (Credit Card Added)</h3>
<p>
  <strong>Condition:</strong> <code>profile.is_trial === true</code> and <code>profile.hasCard === true</code><br />
  <strong>Message:</strong><br />
  <em>Your account has been upgraded, your payment will be processed at the end of the trial period. Trial remaining days: <code>x day(s)</code></em><br />
  Replace <code>x</code> with the actual number of days remaining in the trial.
</p>

<h3>✅ Live Subscription</h3>
<p>
  <strong>Condition:</strong> <code>profile.is_trial === false</code><br />
  <strong>Behavior:</strong> The current active subscription logic and tab interface continue to function as usual.
</p>
