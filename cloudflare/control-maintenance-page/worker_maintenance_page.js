// Environment variables (Secrets) expected:
// - CF_API_TOKEN: Cloudflare API Token with Zone:Read, Routes:Edit permissions
// - CF_ZONE_ID: Zone ID containing the route
// - CF_ROUTE_ID: Route ID to update
// - CF_MAIN_WORKER_NAME: Name of the main application worker script
// - CF_MAINTENANCE_WORKER_NAME: Name of this maintenance worker script
// - CF_CONTROL_TOKEN: Shared bearer token required for maintenance-control endpoints
// - CF_CONTROL_ALLOWED_ORIGIN: Optional browser origin allowed to call the control endpoints

addEventListener('fetch', (event) => {
  event.respondWith(handleRequest(event.request, null).catch((err) => handleError(err)));
});

function corsHeaders(request) {
  const origin = request.headers.get('Origin');
  const allowedOrigin = typeof CF_CONTROL_ALLOWED_ORIGIN !== 'undefined' ? CF_CONTROL_ALLOWED_ORIGIN : '';

  return {
    'Access-Control-Allow-Origin': allowedOrigin && origin === allowedOrigin ? origin : 'null',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    Vary: 'Origin',
  };
}

function jsonResponse(request, body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(request) },
  });
}

function textResponse(request, body, status) {
  return new Response(body, {
    status,
    headers: { 'Content-Type': 'text/plain', ...corsHeaders(request) },
  });
}

function isAuthorizedControlRequest(request) {
  const expectedToken = typeof CF_CONTROL_TOKEN !== 'undefined' ? CF_CONTROL_TOKEN : '';
  const authorization = request.headers.get('Authorization') || '';

  return expectedToken.length > 0 && authorization === `Bearer ${expectedToken}`;
}

async function handleRequest(request, env) {
  const url = new URL(request.url);

  // Handle preflight requests for CORS
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: corsHeaders(request),
    });
  }

  // Check if the request is to update the maintenance mode
  if (url.pathname === '/update-maintenance-mode' && request.method === 'POST') {
    if (!isAuthorizedControlRequest(request)) {
      return textResponse(request, 'Unauthorized', 401);
    }

    let requestBody;
    try {
      requestBody = await request.json();
    } catch (e) {
      return textResponse(request, 'Invalid JSON body', 400);
    }

    const { enabled } = requestBody;

    // Validate input
    if (typeof enabled !== 'boolean') {
      return textResponse(request, 'Invalid request body: "enabled" must be a boolean.', 400);
    }

    try {
      // 1. Update the KV key - REMOVED
      // await env.luxdrop_maintenance_mode.put('enabled', enabled ? 'true' : 'false');
      // console.log(`KV 'enabled' updated to: ${enabled}`);

      // 2. Switch the Cloudflare Route (this is the only action now)

      // Если enabled === true — включаем maintenance worker, иначе убираем воркер с роута
      const targetWorkerScriptName = enabled ? CF_MAINTENANCE_WORKER_NAME : null;
      if (enabled && !targetWorkerScriptName) {
        console.error('Missing worker name configuration (CF_MAINTENANCE_WORKER_NAME) as global variable.');
        throw new Error('Worker configuration missing.');
      }

      console.log(`Attempting to switch route ${CF_ROUTE_ID} to script: ${targetWorkerScriptName}`);
      await updateCloudflareRoute(null, targetWorkerScriptName);
      console.log(`Successfully switched Cloudflare route to script: ${targetWorkerScriptName}`);

      return jsonResponse(request, { success: true, message: `Route switched to ${targetWorkerScriptName ?? 'none'}` });
    } catch (error) {
      console.error('Error during maintenance mode update:', error);
      // Try to revert KV if route update failed?
      // await env.luxdrop_maintenance_mode.put('enabled', !enabled ? 'true' : 'false');
      return textResponse(request, `Failed to update maintenance mode: ${error.message}`, 500);
    }
  }

  // Check if the request is to get the current maintenance mode state - RESTORED with API check
  if (url.pathname === '/get-maintenance-mode' && request.method === 'GET') {
    if (!isAuthorizedControlRequest(request)) {
      return textResponse(request, 'Unauthorized', 401);
    }

    try {
      // Call Cloudflare API to get the current route details
      const routeDetails = await getCurrentRouteDetails(null);

      // Determine state based on the currently active script
      const isMaintenanceScriptActive = routeDetails.script === CF_MAINTENANCE_WORKER_NAME;

      console.log(
        `Get maintenance status: Current script is '${routeDetails.script}'. Maintenance active: ${isMaintenanceScriptActive}`,
      );

      return jsonResponse(request, { enabled: isMaintenanceScriptActive });
    } catch (error) {
      console.error('Error fetching route details for status:', error);
      return textResponse(request, `Failed to get maintenance status: ${error.message}`, 500);
    }
  }

  // If the request reached this worker and is not for /update-maintenance-mode,
  // it means maintenance mode is active (route points here).
  // Always serve the maintenance page.
  // Removed check: const maintenanceMode = await env.luxdrop_maintenance_mode.get('enabled');
  // Removed check: if (maintenanceMode === 'true')

  const maintenanceHtml = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Maintenance</title>
        <style>
            body { font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background-color: #f0f0f0; color: #333; text-align: center; }
            .container { padding: 2em; background-color: #fff; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.1); }
            h1 { color: #cc0000; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>Under Maintenance</h1>
            <p>We are currently performing scheduled maintenance. We should be back online shortly.</p>
            <p>Thank you for your patience.</p>
        </div>
    </body>
    </html>
  `;
  return new Response(maintenanceHtml, {
    status: 503, // Service Unavailable is appropriate for maintenance
    headers: { 'Content-Type': 'text/html' },
  });
}

/**
 * Fetches the current details of the configured Cloudflare route.
 * Uses global variables for CF_API_TOKEN, CF_ZONE_ID, CF_ROUTE_ID
 */
async function getCurrentRouteDetails(env) {
  const apiUrl = `https://api.cloudflare.com/client/v4/zones/${CF_ZONE_ID}/workers/routes/${CF_ROUTE_ID}`;
  const headers = {
    Authorization: `Bearer ${CF_API_TOKEN}`,
    'Content-Type': 'application/json', // Not strictly needed for GET, but good practice
  };

  if (!CF_API_TOKEN || !CF_ZONE_ID || !CF_ROUTE_ID) {
    throw new Error('Missing Cloudflare API credentials or IDs as global variables.');
  }

  try {
    const response = await fetch(apiUrl, { method: 'GET', headers: headers });
    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`Failed to fetch route details: ${response.status} ${response.statusText} - ${errorBody}`);
    }
    const data = await response.json();
    if (!data.success || !data.result) {
      throw new Error(`Failed to parse route details from Cloudflare API: ${JSON.stringify(data.errors)}`);
    }
    return data.result; // Contains id, pattern, script
  } catch (error) {
    console.error('Cloudflare API Error (getCurrentRouteDetails):', error);
    throw error; // Re-throw to be caught by the main handler
  }
}

/**
 * Updates the specified Cloudflare route to point to the target worker script.
 * Uses global variables for CF_API_TOKEN, CF_ZONE_ID, CF_ROUTE_ID
 */
async function updateCloudflareRoute(env, targetScriptName) {
  const apiUrl = `https://api.cloudflare.com/client/v4/zones/${CF_ZONE_ID}/workers/routes/${CF_ROUTE_ID}`;
  const headers = {
    Authorization: `Bearer ${CF_API_TOKEN}`,
    'Content-Type': 'application/json',
  };

  if (!CF_API_TOKEN || !CF_ZONE_ID || !CF_ROUTE_ID) {
    throw new Error('Missing Cloudflare API credentials or IDs as global variables.');
  }

  try {
    // 1. Get the current route configuration to preserve the pattern
    const getResponse = await fetch(apiUrl, { method: 'GET', headers: headers });
    if (!getResponse.ok) {
      const errorBody = await getResponse.text();
      throw new Error(`Failed to fetch route details: ${getResponse.status} ${getResponse.statusText} - ${errorBody}`);
    }
    const routeData = await getResponse.json();
    if (!routeData.success || !routeData.result) {
      throw new Error(`Failed to parse route details from Cloudflare API: ${JSON.stringify(routeData.errors)}`);
    }
    const currentPattern = routeData.result.pattern;

    // 2. Update the route with the new script name
    const putBody = targetScriptName
      ? { pattern: currentPattern, script: targetScriptName }
      : { pattern: currentPattern }; // Без script — роут будет без воркера

    const putResponse = await fetch(apiUrl, {
      method: 'PUT',
      headers: headers,
      body: JSON.stringify(putBody),
    });

    if (!putResponse.ok) {
      const errorBody = await putResponse.text();
      throw new Error(`Failed to update route: ${putResponse.status} ${putResponse.statusText} - ${errorBody}`);
    }
    const updateResult = await putResponse.json();
    if (!updateResult.success) {
      throw new Error(`Cloudflare API reported failure on route update: ${JSON.stringify(updateResult.errors)}`);
    }
  } catch (error) {
    console.error('Cloudflare API Error:', error);
    throw error; // Re-throw the error to be caught by the main handler
  }
}

function handleError(err) {
  console.error('Error:', err);
  return new Response('Internal Server Error', { status: 500 });
}
