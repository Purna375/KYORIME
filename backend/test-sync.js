fetch('https://kyorime.vercel.app/api/auth/sync', {method: 'POST'})
  .then(async r => {
    console.log(r.status);
    console.log(await r.text());
  })
  .catch(console.error);
