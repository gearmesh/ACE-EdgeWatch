import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

// Strictly allowlisted upstream status endpoints (no user-supplied URLs)
const GENESYS_COMPONENTS_API = 'https://status.mypurecloud.com/api/v2/components.json';
const GENESYS_SUMMARY_API = 'https://status.mypurecloud.com/api/v2/summary.json';
const GENESYS_PAGE_URL = 'https://status.mypurecloud.com/';

const GUIDEWIRE_SUMMARY_API = 'https://status.guidewire.com/api/v2/summary.json';
const GUIDEWIRE_PAGE_URL = 'https://status.guidewire.com/';

const SALESFORCE_PRODUCT_API = 'https://api.status.salesforce.com/v1/products/Salesforce_Services';
const TABLEAU_PRODUCT_API = 'https://api.status.salesforce.com/v1/products/Tableau';
const MULESOFT_PRODUCT_API = 'https://api.status.salesforce.com/v1/products/Mulesoft';
const SALESFORCE_PREVIEW_API = 'https://api.status.salesforce.com/v1/instances/status/preview';

const AWS_DOWNDETECTOR_URL = 'https://downdetector.com/status/aws-amazon-web-services/';
const AWS_HEALTH_EVENTS_URL = 'https://health.aws.amazon.com/public/currentevents';

const AZURE_DOWNDETECTOR_URL = 'https://downdetector.com/status/windows-azure/';
const AZURE_STATUS_FEED_URL = 'https://azure.status.microsoft/en-us/status/feed/';

const M365_DOWNDETECTOR_URL = 'https://downdetector.com/status/microsoft-365/';
const M365_MAC_FEED_URL = 'https://status.office365.com/api/feed/mac';
const M365_SERVICES_API_URL = 'https://status.cloud.microsoft/api/posts/m365Consumer';

const MSENTRA_DOWNDETECTOR_URL = 'https://downdetector.com/status/microsoft-entra/';
const MSENTRA_OPENID_URL = 'https://login.microsoftonline.com/common/v2.0/.well-known/openid-configuration';

const MSTEAMS_DOWNDETECTOR_URL = 'https://downdetector.com/status/teams/';
const MSTEAMS_GATEWAY_URL = 'https://teams.microsoft.com/';

const OUTLOOK_DOWNDETECTOR_URL = 'https://downdetector.com/status/outlook/';
const OUTLOOK_EXCHANGE_URL = 'https://outlook.office365.com/EWS/Exchange.asmx';

const INTUNE_STATUSGATOR_URL = 'https://statusgator.com/services/microsoft-intune';
const INTUNE_ENDPOINT_URL = 'https://manage.microsoft.com/';

const ADYEN_ACTIVE_INCIDENTS_API = 'https://status.adyen.com/api/incident-messages/active';
const ADYEN_STATUS_PAGE_URL = 'https://status.adyen.com/';

const APPLE_STATUS_JSONP_URL = 'https://www.apple.com/support/systemstatus/data/system_status_en_US.js';
const APPLE_STATUS_PAGE_URL = 'https://www.apple.com/support/systemstatus/';

const GITHUB_SUMMARY_API = 'https://www.githubstatus.com/api/v2/summary.json';
const GITHUB_STATUS_PAGE_URL = 'https://www.githubstatus.com/';

const GOOGLEPAY_PRODUCTS_API = 'https://pay.google.com/status/products.json';
const GOOGLEPAY_INCIDENTS_API = 'https://pay.google.com/status/incidents.json';
const GOOGLEPAY_STATUS_PAGE_URL = 'https://pay.google.com/status/';

const OPENTEXT_SUMMARY_API = 'https://status.opentext.com/api/v2/summary.json';
const OPENTEXT_STATUS_PAGE_URL = 'https://status.opentext.com/';

const TARGET_US_REGION_REGEX = /^americas\s*\(\s*us\s*(east|west)\s*\)$/i;

interface SalesforceApiInstance {
  key: string;
  location?: string;
  environment?: string;
  status?: string;
  isActive?: boolean;
}

interface SalesforceAffectedInstance {
  key: string;
  environment: string;
  status: string;
}

interface StatuspageComponent {
  id: string;
  name: string;
  status: string;
  group?: boolean;
  group_id?: string | null;
}

interface DegradedGenesysItem {
  serviceName: string;
  regionName: string;
  statusLabel: string;
}

interface DegradedGuidewireItem {
  name: string;
  statusLabel: string;
  affectedRegions: string[];
}

const STATUS_SEVERITY: Record<string, number> = {
  major_outage: 4,
  partial_outage: 3,
  degraded_performance: 2,
  under_maintenance: 1,
  operational: 0,
};

function formatStatusLabel(status: string, operationalLabel: string): string {
  switch (status.toLowerCase()) {
    case 'operational':
      return operationalLabel;
    case 'degraded_performance':
      return 'Degraded Performance';
    case 'partial_outage':
      return 'Partial Outage';
    case 'major_outage':
      return 'Major Outage';
    case 'under_maintenance':
      return 'Maintenance';
    default:
      return status.replace(/_/g, ' ');
  }
}

async function fetchWithTimeout(url: string, timeoutMs: number = 9000): Promise<globalThis.Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'ACE-EdgeWatch-HealthMonitor/1.0',
        Accept: 'application/json, text/html;q=0.9, */*;q=0.8',
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

function evaluateGenesysComponents(components: StatuspageComponent[]): {
  status: 'operational' | 'degraded';
  serviceCount: number;
  lineItemCount: number;
  degradedItems: DegradedGenesysItem[];
} {
  const groupNameById = new Map<string, string>();
  for (const comp of components) {
    if (comp.group || !comp.group_id) {
      groupNameById.set(comp.id, comp.name);
    }
  }

  const targetRegionItems = components.filter(
    (comp) => comp.group_id && TARGET_US_REGION_REGEX.test((comp.name || '').trim())
  );

  if (targetRegionItems.length === 0) {
    throw new Error('No Americas (US East) or Americas (US West) status items found');
  }

  const inspectedServiceIds = new Set<string>();
  const degradedItems: DegradedGenesysItem[] = [];

  for (const item of targetRegionItems) {
    if (item.group_id) inspectedServiceIds.add(item.group_id);
    const normalized = (item.status || '').trim().toLowerCase();
    if (normalized !== 'operational') {
      degradedItems.push({
        serviceName: (item.group_id && groupNameById.get(item.group_id)) || 'Genesys Cloud Service',
        regionName: item.name.trim(),
        statusLabel: formatStatusLabel(normalized, 'Normal Operations'),
      });
    }
  }

  return {
    status: degradedItems.length === 0 ? 'operational' : 'degraded',
    serviceCount: inspectedServiceIds.size,
    lineItemCount: targetRegionItems.length,
    degradedItems,
  };
}

function evaluateGenesysHtml(html: string): {
  status: 'operational' | 'degraded';
  serviceCount: number;
  lineItemCount: number;
  degradedItems: DegradedGenesysItem[];
} {
  // Parse group containers and their nested Americas (US East) & Americas (US West) component rows
  const blockRegex =
    /class="[^"]*component-inner-container[^"]*"[^>]*data-component-status="([^"]+)"[^>]*>[\s\S]*?<span[^>]*class="[^"]*name[^"]*"[^>]*>([\s\S]*?)<\/span>/gi;

  let currentGroupName = 'Genesys Cloud Service';
  const matchedServices = new Set<string>();
  let lineItemCount = 0;
  const degradedItems: DegradedGenesysItem[] = [];

  let match: RegExpExecArray | null;
  while ((match = blockRegex.exec(html)) !== null) {
    const rawStatus = (match[1] || '').trim().toLowerCase();
    const rawName = (match[2] || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (!rawName) continue;

    if (TARGET_US_REGION_REGEX.test(rawName)) {
      lineItemCount += 1;
      matchedServices.add(currentGroupName);
      if (rawStatus !== 'operational') {
        degradedItems.push({
          serviceName: currentGroupName,
          regionName: rawName,
          statusLabel: formatStatusLabel(rawStatus, 'Normal Operations'),
        });
      }
    } else if (!/^(americas|asia pacific|emea|fedramp)\b/i.test(rawName)) {
      currentGroupName = rawName;
    }
  }

  if (lineItemCount === 0) {
    throw new Error('Could not extract Americas (US East) / Americas (US West) items from HTML');
  }

  return {
    status: degradedItems.length === 0 ? 'operational' : 'degraded',
    serviceCount: matchedServices.size || Math.ceil(lineItemCount / 2),
    lineItemCount,
    degradedItems,
  };
}

async function handleGenesysStatus(_req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');

  // 1) Primary: Official Genesys Statuspage JSON API (components.json, then summary.json)
  for (const apiUrl of [GENESYS_COMPONENTS_API, GENESYS_SUMMARY_API]) {
    try {
      const upstream = await fetchWithTimeout(apiUrl, 9000);
      if (!upstream.ok) continue;
      const data = (await upstream.json()) as { components?: StatuspageComponent[] };
      const components = Array.isArray(data.components) ? data.components : [];
      if (components.length === 0) continue;

      const evaluated = evaluateGenesysComponents(components);
      return res.json({
        ...evaluated,
        source: 'api',
        checkedAt: new Date().toISOString(),
      });
    } catch {
      // Fall through to next endpoint
    }
  }

  // 2) Fallback: Fetch and parse the full HTML page contents of https://status.mypurecloud.com/
  try {
    const htmlRes = await fetchWithTimeout(GENESYS_PAGE_URL, 10000);
    if (!htmlRes.ok) {
      return res.status(502).json({ error: `Upstream returned HTTP ${htmlRes.status}` });
    }
    const html = await htmlRes.text();
    const evaluated = evaluateGenesysHtml(html);
    return res.json({
      ...evaluated,
      source: 'html',
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Upstream fetch failed';
    return res.status(502).json({ error: detail });
  }
}

async function handleGuidewireStatus(_req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');

  try {
    const upstream = await fetchWithTimeout(GUIDEWIRE_SUMMARY_API, 9000);
    if (!upstream.ok) {
      throw new Error(`HTTP ${upstream.status}`);
    }
    const data = (await upstream.json()) as { components?: StatuspageComponent[] };
    const allComponents = Array.isArray(data.components) ? data.components : [];
    if (allComponents.length === 0) {
      throw new Error('No service items returned from status.guidewire.com');
    }

    const topLevelServices = allComponents.filter((c) => !c.group_id);
    const servicesToInspect = topLevelServices.length > 0 ? topLevelServices : allComponents;

    const childrenByGroup = new Map<string, StatuspageComponent[]>();
    for (const comp of allComponents) {
      if (comp.group_id) {
        const list = childrenByGroup.get(comp.group_id) || [];
        list.push(comp);
        childrenByGroup.set(comp.group_id, list);
      }
    }

    const degradedServices: DegradedGuidewireItem[] = [];
    for (const service of servicesToInspect) {
      const children = childrenByGroup.get(service.id) || [];
      const nonOpChildren = children.filter(
        (child) => (child.status || '').toLowerCase() !== 'operational'
      );
      const ownStatus = (service.status || 'operational').toLowerCase();

      if (ownStatus !== 'operational' || nonOpChildren.length > 0) {
        let worstStatus = ownStatus;
        for (const child of nonOpChildren) {
          const childStatus = (child.status || '').toLowerCase();
          if ((STATUS_SEVERITY[childStatus] ?? 1) > (STATUS_SEVERITY[worstStatus] ?? 0)) {
            worstStatus = childStatus;
          }
        }
        degradedServices.push({
          name: service.name,
          statusLabel: formatStatusLabel(worstStatus, 'Operational'),
          affectedRegions: nonOpChildren.map((c) => c.name),
        });
      }
    }

    return res.json({
      status: degradedServices.length === 0 ? 'operational' : 'degraded',
      totalServices: servicesToInspect.length,
      degradedServices,
      source: 'api',
      checkedAt: new Date().toISOString(),
    });
  } catch {
    // Fallback: inspect raw HTML of https://status.guidewire.com/
    try {
      const htmlRes = await fetchWithTimeout(GUIDEWIRE_PAGE_URL, 10000);
      if (!htmlRes.ok) {
        return res.status(502).json({ error: `Upstream returned HTTP ${htmlRes.status}` });
      }
      const html = await htmlRes.text();
      const statusRegex =
        /data-component-status="([^"]+)"[\s\S]*?<span[^>]*class="[^"]*name[^"]*"[^>]*>([\s\S]*?)<\/span>/gi;
      let total = 0;
      const degradedServices: DegradedGuidewireItem[] = [];
      let match: RegExpExecArray | null;
      while ((match = statusRegex.exec(html)) !== null) {
        total += 1;
        const rawStatus = (match[1] || '').trim().toLowerCase();
        const rawName = (match[2] || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
        if (rawStatus && rawStatus !== 'operational') {
          degradedServices.push({
            name: rawName || 'Guidewire Cloud Service',
            statusLabel: formatStatusLabel(rawStatus, 'Operational'),
            affectedRegions: [],
          });
        }
      }

      if (total === 0) {
        return res.status(502).json({ error: 'Could not extract Guidewire service rows from HTML' });
      }

      return res.json({
        status: degradedServices.length === 0 ? 'operational' : 'degraded',
        totalServices: total,
        degradedServices,
        source: 'html',
        checkedAt: new Date().toISOString(),
      });
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Upstream fetch failed';
      return res.status(502).json({ error: detail });
    }
  }
}

function classifySalesforceStatus(
  rawStatus: string
): 'available' | 'serviceDisruption' | 'degradation' | 'maintenance' {
  const s = (rawStatus || 'OK').trim().toUpperCase();
  if (s === 'OK' || s === 'AVAILABLE') return 'available';
  if (s.includes('MAJOR_INCIDENT') || s.includes('DISRUPTION')) return 'serviceDisruption';
  if (s.includes('MINOR_INCIDENT') || s.includes('DEGRADATION')) return 'degradation';
  if (s.includes('MAINTENANCE')) return 'maintenance';
  return 'available';
}

function formatSalesforceDetailStatus(rawStatus: string): string {
  switch ((rawStatus || '').trim().toUpperCase()) {
    case 'MAJOR_INCIDENT_CORE':
      return 'Service Disruption';
    case 'MAJOR_INCIDENT_NONCORE':
      return 'Service Disruption (Non-Core)';
    case 'MINOR_INCIDENT_CORE':
      return 'Degradation';
    case 'MINOR_INCIDENT_NONCORE':
      return 'Degradation (Non-Core)';
    case 'MAINTENANCE_CORE':
      return 'Maintenance';
    case 'MAINTENANCE_NONCORE':
      return 'Maintenance (Non-Core)';
    default:
      return 'Available';
  }
}

async function inspectSalesforceTrustProduct(
  productApiUrl: string,
  fallbackName: string,
  res: Response
) {
  res.setHeader('Cache-Control', 'no-store');

  try {
    const [productRes, previewRes] = await Promise.all([
      fetchWithTimeout(productApiUrl, 10000),
      fetchWithTimeout(SALESFORCE_PREVIEW_API, 10000).catch(() => null),
    ]);

    if (!productRes.ok) {
      return res.status(502).json({ error: `Status API returned HTTP ${productRes.status}` });
    }

    const productData = (await productRes.json()) as {
      name?: string;
      Instances?: SalesforceApiInstance[];
    };

    const rawInstances = Array.isArray(productData.Instances) ? productData.Instances : [];
    if (rawInstances.length === 0) {
      return res.status(502).json({ error: `No ${fallbackName} instances returned` });
    }

    // Merge real-time instance statuses from /v1/instances/status/preview (matches status.salesforce.com UI)
    const liveStatusByKey = new Map<string, string>();
    if (previewRes && previewRes.ok) {
      try {
        const previewList = (await previewRes.json()) as SalesforceApiInstance[];
        if (Array.isArray(previewList)) {
          for (const item of previewList) {
            if (item && typeof item.key === 'string' && typeof item.status === 'string') {
              liveStatusByKey.set(item.key, item.status);
            }
          }
        }
      } catch {
        // Proceed with product instance status if preview JSON fails
      }
    }

    // Apply synthetic "Americas" checkbox filter (location === 'NA' on status.salesforce.com)
    const americasInstances = rawInstances.filter((inst) => {
      if (!inst || inst.isActive === false || !inst.key) return false;
      const loc = (inst.location || '').trim().toUpperCase();
      return loc === 'NA' || loc === 'AMERICAS';
    });

    if (americasInstances.length === 0) {
      return res.status(502).json({ error: `No active Americas instances found for ${fallbackName}` });
    }

    const available: string[] = [];
    const serviceDisruption: SalesforceAffectedInstance[] = [];
    const degradation: SalesforceAffectedInstance[] = [];
    const maintenance: SalesforceAffectedInstance[] = [];

    for (const inst of americasInstances) {
      const liveRawStatus = liveStatusByKey.get(inst.key) || inst.status || 'OK';
      const bucket = classifySalesforceStatus(liveRawStatus);
      const env = (inst.environment || 'production').toLowerCase();

      if (bucket === 'available') {
        available.push(inst.key);
      } else if (bucket === 'serviceDisruption') {
        serviceDisruption.push({
          key: inst.key,
          environment: env,
          status: formatSalesforceDetailStatus(liveRawStatus),
        });
      } else if (bucket === 'degradation') {
        degradation.push({
          key: inst.key,
          environment: env,
          status: formatSalesforceDetailStatus(liveRawStatus),
        });
      } else {
        maintenance.push({
          key: inst.key,
          environment: env,
          status: formatSalesforceDetailStatus(liveRawStatus),
        });
      }
    }

    const naturalSort = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });
    available.sort(naturalSort);
    serviceDisruption.sort((a, b) => naturalSort(a.key, b.key));
    degradation.sort((a, b) => naturalSort(a.key, b.key));
    maintenance.sort((a, b) => naturalSort(a.key, b.key));

    return res.json({
      productName: productData.name || fallbackName,
      region: 'Americas',
      totalCount: americasInstances.length,
      counts: {
        available: available.length,
        serviceDisruption: serviceDisruption.length,
        degradation: degradation.length,
        maintenance: maintenance.length,
      },
      items: {
        available,
        serviceDisruption,
        degradation,
        maintenance,
      },
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Upstream fetch failed';
    return res.status(502).json({ error: detail });
  }
}

async function handleSalesforceStatus(_req: Request, res: Response) {
  return inspectSalesforceTrustProduct(SALESFORCE_PRODUCT_API, 'Salesforce Services', res);
}

async function handleTableauStatus(_req: Request, res: Response) {
  return inspectSalesforceTrustProduct(TABLEAU_PRODUCT_API, 'Tableau', res);
}

async function handleMulesoftStatus(_req: Request, res: Response) {
  return inspectSalesforceTrustProduct(MULESOFT_PRODUCT_API, 'MuleSoft', res);
}

interface AwsHealthEventRaw {
  arn?: string;
  region_name?: string;
  service_name?: string;
  status?: string | number;
  summary?: string;
  end_time?: string | number;
}

function decodeTextWithBom(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    return new TextDecoder('utf-16be').decode(bytes);
  }
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder('utf-16le').decode(bytes);
  }
  return new TextDecoder('utf-8').decode(bytes);
}

function isNorthAmericaOrGlobalAwsEvent(ev: AwsHealthEventRaw): boolean {
  const haystack = `${ev.arn || ''} ${ev.region_name || ''}`.toLowerCase();
  return (
    /(^|[:\s(])(us-|ca-|us-gov-)/.test(haystack) ||
    haystack.includes('us east') ||
    haystack.includes('us west') ||
    haystack.includes('n. virginia') ||
    haystack.includes('ohio') ||
    haystack.includes('n. california') ||
    haystack.includes('oregon') ||
    haystack.includes('canada') ||
    haystack.includes('north america') ||
    haystack.includes('global')
  );
}

async function handleAwsStatus(_req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');

  // 1) Primary: Attempt direct inspection of DownDetector AWS page
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const ddRes = await fetch(AWS_DOWNDETECTOR_URL, {
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });
      if (ddRes.ok) {
        const html = (await ddRes.text()).toLowerCase();
        if (html.includes('user reports indicate no current problems')) {
          return res.json({
            status: 'healthy',
            headline: 'AWS & E-Commerce Cloud is Healthy',
            detail: 'DownDetector reports no current problems at Amazon Web Services.',
            source: 'downdetector',
            activeEvents: [],
            otherRegionCount: 0,
            checkedAt: new Date().toISOString(),
          });
        }
        if (html.includes('user reports indicate possible problems')) {
          return res.json({
            status: 'warning',
            headline: 'AWS & E-Commerce Cloud is Degraded',
            detail: 'DownDetector indicates possible problems at Amazon Web Services.',
            source: 'downdetector',
            activeEvents: [],
            otherRegionCount: 0,
            checkedAt: new Date().toISOString(),
          });
        }
        if (html.includes('user reports indicate problems')) {
          return res.json({
            status: 'critical',
            headline: 'AWS & E-Commerce Cloud is Not Healthy',
            detail: 'DownDetector reports active problems at Amazon Web Services.',
            source: 'downdetector',
            activeEvents: [],
            otherRegionCount: 0,
            checkedAt: new Date().toISOString(),
          });
        }
      }
    } finally {
      clearTimeout(timer);
    }
  } catch {
    // Fall through to official AWS Health Dashboard feed
  }

  // 2) Reliable Fallback: Official AWS Health Dashboard live currentevents feed
  try {
    const awsRes = await fetchWithTimeout(AWS_HEALTH_EVENTS_URL, 9000);
    if (!awsRes.ok) {
      return res.status(502).json({ error: `AWS Health API returned HTTP ${awsRes.status}` });
    }

    const decoded = decodeTextWithBom(await awsRes.arrayBuffer());
    const parsed = JSON.parse(decoded) as AwsHealthEventRaw[];
    const events = Array.isArray(parsed) ? parsed : [];

    const openEvents = events.filter((ev) => !ev.end_time && String(ev.status ?? '0') !== '0');
    const naGlobalEvents = openEvents.filter(isNorthAmericaOrGlobalAwsEvent);
    const otherRegionCount = Math.max(0, openEvents.length - naGlobalEvents.length);

    if (naGlobalEvents.length === 0) {
      return res.json({
        status: 'healthy',
        headline: 'AWS & E-Commerce Cloud is Healthy',
        detail: 'No active AWS North America or Global service disruptions detected.',
        source: 'aws-health',
        activeEvents: [],
        otherRegionCount,
        checkedAt: new Date().toISOString(),
      });
    }

    const hasCritical = naGlobalEvents.some((ev) => String(ev.status) === '3');
    const mappedEvents = naGlobalEvents.map((ev) => ({
      region: ev.region_name || 'Global',
      service: ev.service_name || 'AWS Service',
      summary: ev.summary || 'Service event reported',
      severity: String(ev.status) === '3' ? ('critical' as const) : ('warning' as const),
    }));

    return res.json({
      status: hasCritical ? 'critical' : 'warning',
      headline: hasCritical
        ? 'AWS & E-Commerce Cloud is Not Healthy'
        : 'AWS & E-Commerce Cloud is Degraded',
      detail: `${mappedEvents.length} active AWS North America / Global event${mappedEvents.length === 1 ? '' : 's'} detected.`,
      source: 'aws-health',
      activeEvents: mappedEvents,
      otherRegionCount,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Upstream fetch failed';
    return res.status(502).json({ error: detail });
  }
}

function stripXmlToPlainText(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function handleAzureStatus(_req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');

  // 1) Primary: Attempt direct inspection of DownDetector Azure page
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const ddRes = await fetch(AZURE_DOWNDETECTOR_URL, {
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });
      if (ddRes.ok) {
        const html = (await ddRes.text()).toLowerCase();
        if (html.includes('user reports indicate no current problems')) {
          return res.json({
            status: 'healthy',
            headline: 'Azure & SSO Cloud is Healthy',
            detail: 'DownDetector reports no current problems at Windows Azure.',
            source: 'downdetector',
            activeEvents: [],
            checkedAt: new Date().toISOString(),
          });
        }
        if (html.includes('user reports indicate possible problems')) {
          return res.json({
            status: 'warning',
            headline: 'Azure & SSO Cloud is Degraded',
            detail: 'DownDetector indicates possible problems at Windows Azure.',
            source: 'downdetector',
            activeEvents: [],
            checkedAt: new Date().toISOString(),
          });
        }
        if (html.includes('user reports indicate problems')) {
          return res.json({
            status: 'critical',
            headline: 'Azure & SSO Cloud is Not Healthy',
            detail: 'DownDetector reports active problems at Windows Azure.',
            source: 'downdetector',
            activeEvents: [],
            checkedAt: new Date().toISOString(),
          });
        }
      }
    } finally {
      clearTimeout(timer);
    }
  } catch {
    // Fall through to official Microsoft Azure Status RSS feed
  }

  // 2) Reliable Fallback: Official Microsoft Azure Status active incidents RSS feed
  try {
    const feedRes = await fetchWithTimeout(AZURE_STATUS_FEED_URL, 9000);
    if (!feedRes.ok) {
      return res.status(502).json({ error: `Azure Status feed returned HTTP ${feedRes.status}` });
    }

    const xml = await feedRes.text();
    if (!xml.includes('<rss') && !xml.includes('<channel')) {
      return res.status(502).json({ error: 'Unexpected Azure Status feed format' });
    }

    const itemRegex = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
    const activeEvents: Array<{ title: string; summary: string; severity: 'warning' | 'critical' }> = [];
    let match: RegExpExecArray | null;

    while ((match = itemRegex.exec(xml)) !== null) {
      const block = match[1] || '';
      const titleMatch = block.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
      const descMatch = block.match(/<description\b[^>]*>([\s\S]*?)<\/description>/i);
      const title = stripXmlToPlainText(titleMatch?.[1] || 'Azure Service Incident');
      const fullSummary = stripXmlToPlainText(descMatch?.[1] || '');
      const summary = fullSummary.length > 220 ? `${fullSummary.slice(0, 217)}...` : fullSummary;
      const combined = `${title} ${fullSummary}`.toLowerCase();
      const isCritical =
        combined.includes('outage') ||
        combined.includes('unavailable') ||
        combined.includes('disruption') ||
        combined.includes('service down') ||
        combined.includes('critical');

      activeEvents.push({
        title,
        summary,
        severity: isCritical ? 'critical' : 'warning',
      });
    }

    if (activeEvents.length === 0) {
      return res.json({
        status: 'healthy',
        headline: 'Azure & SSO Cloud is Healthy',
        detail: 'No active Microsoft Azure service incidents reported.',
        source: 'azure-status',
        activeEvents: [],
        checkedAt: new Date().toISOString(),
      });
    }

    const hasCritical = activeEvents.some((ev) => ev.severity === 'critical');
    return res.json({
      status: hasCritical ? 'critical' : 'warning',
      headline: hasCritical
        ? 'Azure & SSO Cloud is Not Healthy'
        : 'Azure & SSO Cloud is Degraded',
      detail: `${activeEvents.length} active Microsoft Azure incident${activeEvents.length === 1 ? '' : 's'} reported.`,
      source: 'azure-status',
      activeEvents,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Upstream fetch failed';
    return res.status(502).json({ error: detail });
  }
}

interface M365ServicePostRaw {
  ServiceDisplayName?: string;
  Title?: string;
  Message?: string;
  Status?: string;
}

async function handleMicrosoft365Status(_req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');

  // 1) Primary: Attempt direct inspection of DownDetector Microsoft 365 page
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const ddRes = await fetch(M365_DOWNDETECTOR_URL, {
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });
      if (ddRes.ok) {
        const html = (await ddRes.text()).toLowerCase();
        if (html.includes('user reports indicate no current problems')) {
          return res.json({
            status: 'healthy',
            headline: 'Microsoft 365 is Healthy',
            detail: 'DownDetector reports no current problems at Microsoft 365.',
            source: 'downdetector',
            activeEvents: [],
            checkedAt: new Date().toISOString(),
          });
        }
        if (html.includes('user reports indicate possible problems')) {
          return res.json({
            status: 'warning',
            headline: 'Microsoft 365 is Degraded',
            detail: 'DownDetector indicates possible problems at Microsoft 365.',
            source: 'downdetector',
            activeEvents: [],
            checkedAt: new Date().toISOString(),
          });
        }
        if (html.includes('user reports indicate problems')) {
          return res.json({
            status: 'critical',
            headline: 'Microsoft 365 is Not Healthy',
            detail: 'DownDetector reports active problems at Microsoft 365.',
            source: 'downdetector',
            activeEvents: [],
            checkedAt: new Date().toISOString(),
          });
        }
      }
    } finally {
      clearTimeout(timer);
    }
  } catch {
    // Fall through to official Microsoft 365 status feeds
  }

  // 2) Reliable Fallback: Official Microsoft 365 Admin Center RSS + Microsoft 365 Service Health JSON
  try {
    const [macRes, svcRes] = await Promise.all([
      fetchWithTimeout(M365_MAC_FEED_URL, 9000).catch(() => null),
      fetchWithTimeout(M365_SERVICES_API_URL, 9000).catch(() => null),
    ]);

    const activeEvents: Array<{
      service: string;
      title: string;
      summary: string;
      severity: 'warning' | 'critical';
    }> = [];
    let verifiedCount = 0;

    if (macRes && macRes.ok) {
      const xml = await macRes.text();
      if (xml.includes('<rss') || xml.includes('<channel')) {
        verifiedCount += 1;
        const itemRegex = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
        let match: RegExpExecArray | null;
        while ((match = itemRegex.exec(xml)) !== null) {
          const block = match[1] || '';
          const statusMatch = block.match(/<status\b[^>]*>([\s\S]*?)<\/status>/i);
          const itemStatus = stripXmlToPlainText(statusMatch?.[1] || 'Available').toLowerCase();
          if (itemStatus && itemStatus !== 'available' && itemStatus !== 'operational') {
            const titleMatch = block.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
            const descMatch = block.match(/<description\b[^>]*>([\s\S]*?)<\/description>/i);
            const title = stripXmlToPlainText(titleMatch?.[1] || 'Microsoft 365 Admin Center');
            const fullSummary = stripXmlToPlainText(descMatch?.[1] || '');
            const summary = fullSummary.length > 220 ? `${fullSummary.slice(0, 217)}...` : fullSummary;
            const isCritical =
              itemStatus.includes('outage') ||
              itemStatus.includes('unavailable') ||
              itemStatus.includes('disruption') ||
              itemStatus.includes('interruption');
            activeEvents.push({
              service: 'Microsoft 365 Admin Center',
              title,
              summary,
              severity: isCritical ? 'critical' : 'warning',
            });
          }
        }
      }
    }

    if (svcRes && svcRes.ok) {
      const posts = (await svcRes.json()) as M365ServicePostRaw[];
      if (Array.isArray(posts) && posts.length > 0) {
        verifiedCount += posts.length;
        for (const post of posts) {
          const st = (post.Status || 'Operational').trim().toLowerCase();
          if (st !== 'operational' && st !== 'available') {
            const service = post.ServiceDisplayName || 'Microsoft 365 Service';
            const title = stripXmlToPlainText(post.Title || post.Status || 'Service Issue');
            const fullSummary = stripXmlToPlainText(post.Message || '');
            const summary = fullSummary.length > 220 ? `${fullSummary.slice(0, 217)}...` : fullSummary;
            const isCritical =
              st.includes('outage') ||
              st.includes('unavailable') ||
              st.includes('disruption') ||
              st.includes('interruption') ||
              st.includes('down');
            activeEvents.push({
              service,
              title,
              summary,
              severity: isCritical ? 'critical' : 'warning',
            });
          }
        }
      }
    }

    if (verifiedCount === 0) {
      return res.status(502).json({ error: 'Unable to reach official Microsoft 365 status feeds' });
    }

    if (activeEvents.length === 0) {
      return res.json({
        status: 'healthy',
        headline: 'Microsoft 365 is Healthy',
        detail: 'All Microsoft 365 services are currently operational.',
        source: 'microsoft-365',
        activeEvents: [],
        checkedAt: new Date().toISOString(),
      });
    }

    const hasCritical = activeEvents.some((ev) => ev.severity === 'critical');
    return res.json({
      status: hasCritical ? 'critical' : 'warning',
      headline: hasCritical ? 'Microsoft 365 is Not Healthy' : 'Microsoft 365 is Degraded',
      detail: `${activeEvents.length} active Microsoft 365 service issue${activeEvents.length === 1 ? '' : 's'} reported.`,
      source: 'microsoft-365',
      activeEvents,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Upstream fetch failed';
    return res.status(502).json({ error: detail });
  }
}

async function handleMsEntraStatus(_req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');

  // 1) Primary: Attempt direct inspection of DownDetector Microsoft Entra page
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const ddRes = await fetch(MSENTRA_DOWNDETECTOR_URL, {
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });
      if (ddRes.ok) {
        const html = (await ddRes.text()).toLowerCase();
        if (html.includes('user reports indicate no current problems')) {
          return res.json({
            status: 'healthy',
            headline: 'MS Entra is Healthy',
            detail: 'DownDetector reports no current problems at Microsoft Entra.',
            source: 'downdetector',
            activeEvents: [],
            checkedAt: new Date().toISOString(),
          });
        }
        if (html.includes('user reports indicate possible problems')) {
          return res.json({
            status: 'warning',
            headline: 'MS Entra is Degraded',
            detail: 'DownDetector indicates possible problems at Microsoft Entra.',
            source: 'downdetector',
            activeEvents: [],
            checkedAt: new Date().toISOString(),
          });
        }
        if (html.includes('user reports indicate problems')) {
          return res.json({
            status: 'critical',
            headline: 'MS Entra is Not Healthy',
            detail: 'DownDetector reports active problems at Microsoft Entra.',
            source: 'downdetector',
            activeEvents: [],
            checkedAt: new Date().toISOString(),
          });
        }
      }
    } finally {
      clearTimeout(timer);
    }
  } catch {
    // Fall through to official Microsoft Entra & Azure status checks
  }

  // 2) Reliable Fallback: Official Azure/Entra Status RSS + live Entra ID OpenID discovery check
  try {
    const [feedRes, openidRes] = await Promise.all([
      fetchWithTimeout(AZURE_STATUS_FEED_URL, 9000).catch(() => null),
      fetchWithTimeout(MSENTRA_OPENID_URL, 8000).catch(() => null),
    ]);

    const activeEvents: Array<{ title: string; summary: string; severity: 'warning' | 'critical' }> = [];
    let verifiedSignal = false;

    if (feedRes && feedRes.ok) {
      const xml = await feedRes.text();
      if (xml.includes('<rss') || xml.includes('<channel')) {
        verifiedSignal = true;
        const itemRegex = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
        let match: RegExpExecArray | null;
        while ((match = itemRegex.exec(xml)) !== null) {
          const block = match[1] || '';
          const titleMatch = block.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
          const descMatch = block.match(/<description\b[^>]*>([\s\S]*?)<\/description>/i);
          const title = stripXmlToPlainText(titleMatch?.[1] || 'Microsoft Entra Incident');
          const fullSummary = stripXmlToPlainText(descMatch?.[1] || '');
          const combined = `${title} ${fullSummary}`.toLowerCase();

          // Filter to Entra / Active Directory / Identity / Auth / MFA / Multi-service incidents
          const isEntraRelevant =
            combined.includes('entra') ||
            combined.includes('active directory') ||
            combined.includes('identity') ||
            combined.includes('authentication') ||
            combined.includes('sign-in') ||
            combined.includes('sign in') ||
            combined.includes('mfa') ||
            combined.includes('sso') ||
            combined.includes('multiple azure services');

          if (!isEntraRelevant) continue;

          const summary = fullSummary.length > 220 ? `${fullSummary.slice(0, 217)}...` : fullSummary;
          const isCritical =
            combined.includes('outage') ||
            combined.includes('unavailable') ||
            combined.includes('disruption') ||
            combined.includes('service down') ||
            combined.includes('critical');

          activeEvents.push({
            title,
            summary,
            severity: isCritical ? 'critical' : 'warning',
          });
        }
      }
    }

    let openidHealthy = false;
    if (openidRes && openidRes.ok) {
      try {
        const meta = (await openidRes.json()) as { token_endpoint?: string };
        if (typeof meta.token_endpoint === 'string' && meta.token_endpoint.startsWith('https://')) {
          openidHealthy = true;
          verifiedSignal = true;
        }
      } catch {
        // Ignore parse failure
      }
    }

    if (!verifiedSignal) {
      return res.status(502).json({ error: 'Unable to reach official Microsoft Entra status endpoints' });
    }

    if (activeEvents.length === 0 && openidHealthy) {
      return res.json({
        status: 'healthy',
        headline: 'MS Entra is Healthy',
        detail: 'No active Microsoft Entra incidents; authentication endpoint verified operational.',
        source: 'microsoft-entra',
        activeEvents: [],
        checkedAt: new Date().toISOString(),
      });
    }

    if (activeEvents.length === 0 && !openidHealthy) {
      return res.json({
        status: 'warning',
        headline: 'MS Entra is Degraded',
        detail: 'No official Azure status incident listed, but the Entra sign-in endpoint did not validate cleanly.',
        source: 'microsoft-entra',
        activeEvents: [],
        checkedAt: new Date().toISOString(),
      });
    }

    const hasCritical = activeEvents.some((ev) => ev.severity === 'critical');
    return res.json({
      status: hasCritical ? 'critical' : 'warning',
      headline: hasCritical ? 'MS Entra is Not Healthy' : 'MS Entra is Degraded',
      detail: `${activeEvents.length} active Microsoft Entra identity incident${activeEvents.length === 1 ? '' : 's'} reported.`,
      source: 'microsoft-entra',
      activeEvents,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Upstream fetch failed';
    return res.status(502).json({ error: detail });
  }
}

async function handleMsTeamsStatus(_req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');

  // 1) Primary: Attempt direct inspection of DownDetector Microsoft Teams page
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const ddRes = await fetch(MSTEAMS_DOWNDETECTOR_URL, {
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });
      if (ddRes.ok) {
        const html = (await ddRes.text()).toLowerCase();
        if (html.includes('user reports indicate no current problems')) {
          return res.json({
            status: 'healthy',
            headline: 'MS Teams is Healthy',
            detail: 'DownDetector reports no current problems at Microsoft Teams.',
            source: 'downdetector',
            activeEvents: [],
            checkedAt: new Date().toISOString(),
          });
        }
        if (html.includes('user reports indicate possible problems')) {
          return res.json({
            status: 'warning',
            headline: 'MS Teams is Degraded',
            detail: 'DownDetector indicates possible problems at Microsoft Teams.',
            source: 'downdetector',
            activeEvents: [],
            checkedAt: new Date().toISOString(),
          });
        }
        if (html.includes('user reports indicate problems')) {
          return res.json({
            status: 'critical',
            headline: 'MS Teams is Not Healthy',
            detail: 'DownDetector reports active problems at Microsoft Teams.',
            source: 'downdetector',
            activeEvents: [],
            checkedAt: new Date().toISOString(),
          });
        }
      }
    } finally {
      clearTimeout(timer);
    }
  } catch {
    // Fall through to official Microsoft Teams & M365 status checks
  }

  // 2) Reliable Fallback: Official Microsoft Service Health (Teams) + Admin Center RSS + Teams Gateway
  try {
    const [svcRes, macRes, gwRes] = await Promise.all([
      fetchWithTimeout(M365_SERVICES_API_URL, 9000).catch(() => null),
      fetchWithTimeout(M365_MAC_FEED_URL, 9000).catch(() => null),
      fetchWithTimeout(MSTEAMS_GATEWAY_URL, 8000).catch(() => null),
    ]);

    const activeEvents: Array<{
      service: string;
      title: string;
      summary: string;
      severity: 'warning' | 'critical';
    }> = [];
    let verifiedSignal = false;

    if (svcRes && svcRes.ok) {
      const posts = (await svcRes.json()) as M365ServicePostRaw[];
      if (Array.isArray(posts) && posts.length > 0) {
        const teamsPosts = posts.filter((p) =>
          `${p.ServiceDisplayName || ''}`.toLowerCase().includes('teams')
        );
        if (teamsPosts.length > 0) {
          verifiedSignal = true;
          for (const post of teamsPosts) {
            const st = (post.Status || 'Operational').trim().toLowerCase();
            if (st !== 'operational' && st !== 'available') {
              const title = stripXmlToPlainText(post.Title || post.Status || 'Teams Service Issue');
              const fullSummary = stripXmlToPlainText(post.Message || '');
              const summary = fullSummary.length > 220 ? `${fullSummary.slice(0, 217)}...` : fullSummary;
              const isCritical =
                st.includes('outage') ||
                st.includes('unavailable') ||
                st.includes('disruption') ||
                st.includes('interruption') ||
                st.includes('down');
              activeEvents.push({
                service: 'Microsoft Teams',
                title,
                summary,
                severity: isCritical ? 'critical' : 'warning',
              });
            }
          }
        }
      }
    }

    if (macRes && macRes.ok) {
      const xml = await macRes.text();
      if (xml.includes('<rss') || xml.includes('<channel')) {
        verifiedSignal = true;
        const itemRegex = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
        let match: RegExpExecArray | null;
        while ((match = itemRegex.exec(xml)) !== null) {
          const block = match[1] || '';
          const statusMatch = block.match(/<status\b[^>]*>([\s\S]*?)<\/status>/i);
          const itemStatus = stripXmlToPlainText(statusMatch?.[1] || 'Available').toLowerCase();
          if (itemStatus && itemStatus !== 'available' && itemStatus !== 'operational') {
            const titleMatch = block.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
            const descMatch = block.match(/<description\b[^>]*>([\s\S]*?)<\/description>/i);
            const title = stripXmlToPlainText(titleMatch?.[1] || 'Microsoft 365 / Teams Incident');
            const fullSummary = stripXmlToPlainText(descMatch?.[1] || '');
            const summary = fullSummary.length > 220 ? `${fullSummary.slice(0, 217)}...` : fullSummary;
            const isCritical =
              itemStatus.includes('outage') ||
              itemStatus.includes('unavailable') ||
              itemStatus.includes('disruption') ||
              itemStatus.includes('interruption');
            activeEvents.push({
              service: 'Microsoft 365 / Teams',
              title,
              summary,
              severity: isCritical ? 'critical' : 'warning',
            });
          }
        }
      }
    }

    const gatewayHealthy = Boolean(gwRes && gwRes.ok);
    if (gatewayHealthy) {
      verifiedSignal = true;
    }

    if (!verifiedSignal) {
      return res.status(502).json({ error: 'Unable to reach official Microsoft Teams status endpoints' });
    }

    if (activeEvents.length === 0 && gatewayHealthy) {
      return res.json({
        status: 'healthy',
        headline: 'MS Teams is Healthy',
        detail: 'Microsoft Teams services and web gateway are currently operational.',
        source: 'microsoft-teams',
        activeEvents: [],
        checkedAt: new Date().toISOString(),
      });
    }

    if (activeEvents.length === 0 && !gatewayHealthy) {
      return res.json({
        status: 'warning',
        headline: 'MS Teams is Degraded',
        detail: 'No official outage listed, but the Teams gateway did not respond cleanly.',
        source: 'microsoft-teams',
        activeEvents: [],
        checkedAt: new Date().toISOString(),
      });
    }

    const hasCritical = activeEvents.some((ev) => ev.severity === 'critical');
    return res.json({
      status: hasCritical ? 'critical' : 'warning',
      headline: hasCritical ? 'MS Teams is Not Healthy' : 'MS Teams is Degraded',
      detail: `${activeEvents.length} active Microsoft Teams service issue${activeEvents.length === 1 ? '' : 's'} reported.`,
      source: 'microsoft-teams',
      activeEvents,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Upstream fetch failed';
    return res.status(502).json({ error: detail });
  }
}

async function handleOutlookStatus(_req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');

  // 1) Primary: Attempt direct inspection of DownDetector Outlook page
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const ddRes = await fetch(OUTLOOK_DOWNDETECTOR_URL, {
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });
      if (ddRes.ok) {
        const html = (await ddRes.text()).toLowerCase();
        if (html.includes('user reports indicate no current problems')) {
          return res.json({
            status: 'healthy',
            headline: 'Outlook is Healthy',
            detail: 'DownDetector reports no current problems at Outlook.',
            source: 'downdetector',
            activeEvents: [],
            checkedAt: new Date().toISOString(),
          });
        }
        if (html.includes('user reports indicate possible problems')) {
          return res.json({
            status: 'warning',
            headline: 'Outlook is Degraded',
            detail: 'DownDetector indicates possible problems at Outlook.',
            source: 'downdetector',
            activeEvents: [],
            checkedAt: new Date().toISOString(),
          });
        }
        if (html.includes('user reports indicate problems')) {
          return res.json({
            status: 'critical',
            headline: 'Outlook is Not Healthy',
            detail: 'DownDetector reports active problems at Outlook.',
            source: 'downdetector',
            activeEvents: [],
            checkedAt: new Date().toISOString(),
          });
        }
      }
    } finally {
      clearTimeout(timer);
    }
  } catch {
    // Fall through to official Microsoft Outlook & Exchange Online status checks
  }

  // 2) Reliable Fallback: Official Microsoft Service Health (Outlook) + Admin Center RSS + Exchange Online Endpoint
  try {
    const [svcRes, macRes, ewsRes] = await Promise.all([
      fetchWithTimeout(M365_SERVICES_API_URL, 9000).catch(() => null),
      fetchWithTimeout(M365_MAC_FEED_URL, 9000).catch(() => null),
      fetchWithTimeout(OUTLOOK_EXCHANGE_URL, 8000).catch(() => null),
    ]);

    const activeEvents: Array<{
      service: string;
      title: string;
      summary: string;
      severity: 'warning' | 'critical';
    }> = [];
    let verifiedSignal = false;

    if (svcRes && svcRes.ok) {
      const posts = (await svcRes.json()) as M365ServicePostRaw[];
      if (Array.isArray(posts) && posts.length > 0) {
        const outlookPosts = posts.filter((p) => {
          const name = `${p.ServiceDisplayName || ''}`.toLowerCase();
          return name.includes('outlook') || name.includes('exchange');
        });
        if (outlookPosts.length > 0) {
          verifiedSignal = true;
          for (const post of outlookPosts) {
            const st = (post.Status || 'Operational').trim().toLowerCase();
            if (st !== 'operational' && st !== 'available') {
              const title = stripXmlToPlainText(post.Title || post.Status || 'Outlook Service Issue');
              const fullSummary = stripXmlToPlainText(post.Message || '');
              const summary = fullSummary.length > 220 ? `${fullSummary.slice(0, 217)}...` : fullSummary;
              const isCritical =
                st.includes('outage') ||
                st.includes('unavailable') ||
                st.includes('disruption') ||
                st.includes('interruption') ||
                st.includes('down');
              activeEvents.push({
                service: post.ServiceDisplayName || 'Outlook',
                title,
                summary,
                severity: isCritical ? 'critical' : 'warning',
              });
            }
          }
        }
      }
    }

    if (macRes && macRes.ok) {
      const xml = await macRes.text();
      if (xml.includes('<rss') || xml.includes('<channel')) {
        verifiedSignal = true;
        const itemRegex = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
        let match: RegExpExecArray | null;
        while ((match = itemRegex.exec(xml)) !== null) {
          const block = match[1] || '';
          const statusMatch = block.match(/<status\b[^>]*>([\s\S]*?)<\/status>/i);
          const itemStatus = stripXmlToPlainText(statusMatch?.[1] || 'Available').toLowerCase();
          if (itemStatus && itemStatus !== 'available' && itemStatus !== 'operational') {
            const titleMatch = block.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
            const descMatch = block.match(/<description\b[^>]*>([\s\S]*?)<\/description>/i);
            const title = stripXmlToPlainText(titleMatch?.[1] || 'Microsoft 365 / Outlook Incident');
            const fullSummary = stripXmlToPlainText(descMatch?.[1] || '');
            const summary = fullSummary.length > 220 ? `${fullSummary.slice(0, 217)}...` : fullSummary;
            const isCritical =
              itemStatus.includes('outage') ||
              itemStatus.includes('unavailable') ||
              itemStatus.includes('disruption') ||
              itemStatus.includes('interruption');
            activeEvents.push({
              service: 'Microsoft 365 / Outlook',
              title,
              summary,
              severity: isCritical ? 'critical' : 'warning',
            });
          }
        }
      }
    }

    // Exchange Online returns 401/403 (auth required) or 200 when healthy; 5xx or timeout indicates trouble
    const exchangeHealthy = Boolean(ewsRes && ewsRes.status < 500);
    if (exchangeHealthy) {
      verifiedSignal = true;
    }

    if (!verifiedSignal) {
      return res.status(502).json({ error: 'Unable to reach official Microsoft Outlook status endpoints' });
    }

    if (activeEvents.length === 0 && exchangeHealthy) {
      return res.json({
        status: 'healthy',
        headline: 'Outlook is Healthy',
        detail: 'Outlook.com and Exchange Online services are currently operational.',
        source: 'microsoft-outlook',
        activeEvents: [],
        checkedAt: new Date().toISOString(),
      });
    }

    if (activeEvents.length === 0 && !exchangeHealthy) {
      return res.json({
        status: 'warning',
        headline: 'Outlook is Degraded',
        detail: 'No official outage listed, but the Exchange Online endpoint did not respond cleanly.',
        source: 'microsoft-outlook',
        activeEvents: [],
        checkedAt: new Date().toISOString(),
      });
    }

    const hasCritical = activeEvents.some((ev) => ev.severity === 'critical');
    return res.json({
      status: hasCritical ? 'critical' : 'warning',
      headline: hasCritical ? 'Outlook is Not Healthy' : 'Outlook is Degraded',
      detail: `${activeEvents.length} active Microsoft Outlook service issue${activeEvents.length === 1 ? '' : 's'} reported.`,
      source: 'microsoft-outlook',
      activeEvents,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Upstream fetch failed';
    return res.status(502).json({ error: detail });
  }
}

async function handleIntuneStatus(_req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');

  // 1) Primary: Inspect StatusGator Microsoft Intune status page directly
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const sgRes = await fetch(INTUNE_STATUSGATOR_URL, {
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      });

      if (sgRes.ok) {
        const html = await sgRes.text();

        // Extract the live status headline directly following "Is Microsoft Intune down?"
        const headingMatch = html.match(
          /Is\s+Microsoft\s+Intune\s+down\?\s*<\/h2>\s*<h3\b[^>]*>([\s\S]*?)<\/h3>/i
        );
        // Secondary structured signal from StatusGator's FAQPage JSON-LD
        const faqMatch = html.match(
          /official\s+Microsoft\s+Intune\s+status\s+page,\s*the\s+service\s+is\s+currently\s+([a-z0-9\s-]+?)\s*\./i
        );

        const rawHeadline = stripXmlToPlainText(headingMatch?.[1] || '');
        const rawFaqState = stripXmlToPlainText(faqMatch?.[1] || '');
        const signal = (rawHeadline || rawFaqState).toLowerCase();

        if (signal) {
          const displayStatus = (rawHeadline || `Microsoft Intune is ${rawFaqState}`).slice(0, 140);

          if (
            /\bis\s+up\b/i.test(signal) ||
            signal === 'up' ||
            /\boperational\b/i.test(signal) ||
            /\bno\s+issues\b/i.test(signal)
          ) {
            return res.json({
              status: 'healthy',
              headline: 'Intune is Healthy',
              detail: `StatusGator reports: ${displayStatus}.`,
              source: 'statusgator',
              activeEvents: [],
              checkedAt: new Date().toISOString(),
            });
          }

          if (
            /\bis\s+down\b/i.test(signal) ||
            signal === 'down' ||
            /\bmajor\s+outage\b/i.test(signal) ||
            /\boutage\b/i.test(signal) ||
            /\bdisruption\b/i.test(signal) ||
            /\bunavailable\b/i.test(signal)
          ) {
            return res.json({
              status: 'critical',
              headline: 'Intune is Not Healthy',
              detail: `StatusGator reports: ${displayStatus}.`,
              source: 'statusgator',
              activeEvents: [
                {
                  service: 'Microsoft Intune',
                  title: displayStatus,
                  summary: 'Active outage detected on StatusGator for Microsoft Intune.',
                  severity: 'critical',
                },
              ],
              checkedAt: new Date().toISOString(),
            });
          }

          if (
            /\bwarn/i.test(signal) ||
            /\bdegraded\b/i.test(signal) ||
            /\bmaintenance\b/i.test(signal) ||
            /\bminor\b/i.test(signal) ||
            /\bissue/i.test(signal) ||
            /\bproblem/i.test(signal) ||
            /\bpossible\b/i.test(signal) ||
            /\bearly\s+warning\b/i.test(signal)
          ) {
            return res.json({
              status: 'warning',
              headline: 'Intune is Degraded',
              detail: `StatusGator reports: ${displayStatus}.`,
              source: 'statusgator',
              activeEvents: [
                {
                  service: 'Microsoft Intune',
                  title: displayStatus,
                  summary: 'Warning or service issue detected on StatusGator for Microsoft Intune.',
                  severity: 'warning',
                },
              ],
              checkedAt: new Date().toISOString(),
            });
          }
        }
      }
    } finally {
      clearTimeout(timer);
    }
  } catch {
    // Fall through to official Microsoft Intune / M365 / Azure status feeds
  }

  // 2) Reliable Fallback: Official Microsoft 365 Admin Center RSS + Azure Status RSS + Intune Endpoint
  try {
    const [macRes, azureRes, intuneRes] = await Promise.all([
      fetchWithTimeout(M365_MAC_FEED_URL, 9000).catch(() => null),
      fetchWithTimeout(AZURE_STATUS_FEED_URL, 9000).catch(() => null),
      fetchWithTimeout(INTUNE_ENDPOINT_URL, 8000).catch(() => null),
    ]);

    const activeEvents: Array<{
      service: string;
      title: string;
      summary: string;
      severity: 'warning' | 'critical';
    }> = [];
    let verifiedSignal = false;

    if (macRes && macRes.ok) {
      const xml = await macRes.text();
      if (xml.includes('<rss') || xml.includes('<channel')) {
        verifiedSignal = true;
        const itemRegex = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
        let match: RegExpExecArray | null;
        while ((match = itemRegex.exec(xml)) !== null) {
          const block = match[1] || '';
          const statusMatch = block.match(/<status\b[^>]*>([\s\S]*?)<\/status>/i);
          const itemStatus = stripXmlToPlainText(statusMatch?.[1] || 'Available').toLowerCase();
          if (itemStatus && itemStatus !== 'available' && itemStatus !== 'operational') {
            const titleMatch = block.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
            const descMatch = block.match(/<description\b[^>]*>([\s\S]*?)<\/description>/i);
            const title = stripXmlToPlainText(titleMatch?.[1] || 'Microsoft 365 / Intune Incident');
            const fullSummary = stripXmlToPlainText(descMatch?.[1] || '');
            const summary = fullSummary.length > 220 ? `${fullSummary.slice(0, 217)}...` : fullSummary;
            const isCritical =
              itemStatus.includes('outage') ||
              itemStatus.includes('unavailable') ||
              itemStatus.includes('disruption') ||
              itemStatus.includes('interruption');
            activeEvents.push({
              service: 'Microsoft 365 / Intune',
              title,
              summary,
              severity: isCritical ? 'critical' : 'warning',
            });
          }
        }
      }
    }

    if (azureRes && azureRes.ok) {
      const xml = await azureRes.text();
      if (xml.includes('<rss') || xml.includes('<channel')) {
        verifiedSignal = true;
        const itemRegex = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
        let match: RegExpExecArray | null;
        while ((match = itemRegex.exec(xml)) !== null) {
          const block = match[1] || '';
          const titleMatch = block.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
          const descMatch = block.match(/<description\b[^>]*>([\s\S]*?)<\/description>/i);
          const title = stripXmlToPlainText(titleMatch?.[1] || 'Microsoft Intune Incident');
          const fullSummary = stripXmlToPlainText(descMatch?.[1] || '');
          const combined = `${title} ${fullSummary}`.toLowerCase();

          const isIntuneRelevant =
            combined.includes('intune') ||
            combined.includes('endpoint manager') ||
            combined.includes('device management') ||
            combined.includes('mdm') ||
            combined.includes('multiple azure services');

          if (!isIntuneRelevant) continue;

          const summary = fullSummary.length > 220 ? `${fullSummary.slice(0, 217)}...` : fullSummary;
          const isCritical =
            combined.includes('outage') ||
            combined.includes('unavailable') ||
            combined.includes('disruption') ||
            combined.includes('service down') ||
            combined.includes('critical');
          activeEvents.push({
            service: 'Microsoft Intune',
            title,
            summary,
            severity: isCritical ? 'critical' : 'warning',
          });
        }
      }
    }

    const endpointHealthy = Boolean(intuneRes && intuneRes.status < 500);
    if (endpointHealthy) {
      verifiedSignal = true;
    }

    if (!verifiedSignal) {
      return res.status(502).json({ error: 'Unable to reach StatusGator or Microsoft Intune status endpoints' });
    }

    if (activeEvents.length === 0 && endpointHealthy) {
      return res.json({
        status: 'healthy',
        headline: 'Intune is Healthy',
        detail: 'Microsoft Intune management services are currently operational.',
        source: 'microsoft-intune',
        activeEvents: [],
        checkedAt: new Date().toISOString(),
      });
    }

    if (activeEvents.length === 0 && !endpointHealthy) {
      return res.json({
        status: 'warning',
        headline: 'Intune is Degraded',
        detail: 'No official outage listed, but the Intune management endpoint did not respond cleanly.',
        source: 'microsoft-intune',
        activeEvents: [],
        checkedAt: new Date().toISOString(),
      });
    }

    const hasCritical = activeEvents.some((ev) => ev.severity === 'critical');
    return res.json({
      status: hasCritical ? 'critical' : 'warning',
      headline: hasCritical ? 'Intune is Not Healthy' : 'Intune is Degraded',
      detail: `${activeEvents.length} active Microsoft Intune service issue${activeEvents.length === 1 ? '' : 's'} reported.`,
      source: 'microsoft-intune',
      activeEvents,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Upstream fetch failed';
    return res.status(502).json({ error: detail });
  }
}

interface AdyenRichTextNode {
  value?: string;
  content?: AdyenRichTextNode[];
}

interface AdyenIncidentItemRaw {
  title?: string;
  resolved?: boolean;
  systemAffected?: string;
  severity?: string;
  incidentStatusCollection?: {
    items?: Array<{
      status?: string;
      date?: string;
      description?: {
        json?: AdyenRichTextNode;
      };
    }>;
  };
}

function extractAdyenRichText(node: AdyenRichTextNode | undefined, depth = 0): string {
  if (!node || depth > 8) return '';
  if (typeof node.value === 'string') return node.value;
  if (!Array.isArray(node.content)) return '';
  return node.content
    .map((child) => extractAdyenRichText(child, depth + 1))
    .filter(Boolean)
    .join(' ');
}

const ADYEN_SERVICE_CATEGORIES: ReadonlyArray<{
  key: string;
  name: string;
  description: string;
}> = [
  {
    key: 'PLATFORM_AVAILABILITY',
    name: 'Payments',
    description: '3DS, Checkout, Tokenization, Modifications, Terminals, Tap to Pay',
  },
  {
    key: 'ACQUIRER_PAYMENTS_PERFORMANCE',
    name: 'Payment methods',
    description: 'Card networks, Local payment methods, Issuing banks',
  },
  {
    key: 'CUSTOMER_AREA_REPORTING',
    name: 'Interfaces and operations',
    description: 'Customer Area, Reporting, Webhooks, Onboarding, Support',
  },
  {
    key: 'SETTLEMENT_PAYOUT',
    name: 'Payouts and transfers',
    description: 'Payouts, Transfers, Split payments',
  },
  {
    key: 'ADYEN_FOR_PLATFORMS',
    name: 'Adyen for Platforms',
    description: 'Marketplace & platform payment services',
  },
  {
    key: 'FINANCIAL_PRODUCTS',
    name: 'Financial products',
    description: 'Issuing, Capital, Accounts',
  },
];

function formatAdyenSystemLabel(rawSystem: string | undefined): string {
  if (!rawSystem) return 'Adyen Platform';
  const normalized = rawSystem.trim().toUpperCase();
  const matched = ADYEN_SERVICE_CATEGORIES.find((cat) => cat.key === normalized);
  if (matched) return matched.name;
  return rawSystem
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

interface AdyenServiceStatusItem {
  key: string;
  name: string;
  description: string;
  status: 'operational' | 'warning' | 'critical';
  statusLabel: string;
  noticeCount: number;
}

function buildDefaultAdyenServices(): AdyenServiceStatusItem[] {
  return ADYEN_SERVICE_CATEGORIES.map((cat) => ({
    key: cat.key,
    name: cat.name,
    description: cat.description,
    status: 'operational',
    statusLabel: 'Operational',
    noticeCount: 0,
  }));
}

async function handleAdyenStatus(_req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');

  try {
    // 1) Primary: Official Adyen active incidents JSON API used by https://status.adyen.com/
    const apiRes = await fetchWithTimeout(ADYEN_ACTIVE_INCIDENTS_API, 9000);
    if (apiRes.ok) {
      const payload = (await apiRes.json()) as {
        incidentMessageCollection?: {
          items?: AdyenIncidentItemRaw[];
        };
      };

      const rawItems = payload?.incidentMessageCollection?.items;
      if (Array.isArray(rawItems)) {
        const services = buildDefaultAdyenServices();
        const serviceByKey = new Map(services.map((svc) => [svc.key, svc]));

        const activeEvents: Array<{
          service: string;
          title: string;
          summary: string;
          severity: 'warning' | 'critical';
        }> = [];
        const notices: Array<{
          service: string;
          title: string;
          summary: string;
          severity: 'info';
        }> = [];

        for (const item of rawItems) {
          if (!item || item.resolved === true) continue;

          const sev = (item.severity || 'GREY').trim().toUpperCase();
          const sysKey = (item.systemAffected || '').trim().toUpperCase();
          const service = formatAdyenSystemLabel(item.systemAffected);
          const title = stripXmlToPlainText(item.title || 'Adyen Service Notice').slice(0, 140);
          const statusUpdates = item.incidentStatusCollection?.items;
          const latestUpdate =
            Array.isArray(statusUpdates) && statusUpdates.length > 0
              ? statusUpdates[statusUpdates.length - 1]
              : undefined;
          const rawSummary = stripXmlToPlainText(
            extractAdyenRichText(latestUpdate?.description?.json)
          );
          const summary = rawSummary.length > 220 ? `${rawSummary.slice(0, 217)}...` : rawSummary;

          const targetSvc = serviceByKey.get(sysKey);

          // Adyen's official status.adyen.com mapping:
          // GREY => OPERATIONAL (external/partner informational notice)
          // YELLOW / ORANGE => DEGRADED_PERFORMANCE
          // RED => SEVERELY_DEGRADED_PERFORMANCE
          if (sev === 'RED') {
            activeEvents.push({ service, title, summary, severity: 'critical' });
            if (targetSvc) {
              targetSvc.status = 'critical';
              targetSvc.statusLabel = 'Severely degraded';
            }
          } else if (sev === 'YELLOW' || sev === 'ORANGE') {
            activeEvents.push({ service, title, summary, severity: 'warning' });
            if (targetSvc && targetSvc.status !== 'critical') {
              targetSvc.status = 'warning';
              targetSvc.statusLabel = 'Degraded performance';
            }
          } else {
            notices.push({ service, title, summary, severity: 'info' });
            if (targetSvc) {
              targetSvc.noticeCount += 1;
            }
          }
        }

        if (activeEvents.length === 0) {
          const noticeSuffix =
            notices.length > 0
              ? ` (${notices.length} external partner notice${notices.length === 1 ? '' : 's'} active).`
              : '.';
          return res.json({
            status: 'healthy',
            headline: 'Adyen is Healthy',
            detail: `All Adyen platform services are operational${noticeSuffix}`,
            source: 'adyen-status',
            services,
            activeEvents: [],
            notices,
            checkedAt: new Date().toISOString(),
          });
        }

        const hasCritical = activeEvents.some((ev) => ev.severity === 'critical');
        return res.json({
          status: hasCritical ? 'critical' : 'warning',
          headline: hasCritical ? 'Adyen is Not Healthy' : 'Adyen is Degraded',
          detail: `${activeEvents.length} active Adyen platform incident${activeEvents.length === 1 ? '' : 's'} reported.`,
          source: 'adyen-status',
          services,
          activeEvents,
          notices,
          checkedAt: new Date().toISOString(),
        });
      }
    }

    // 2) Fallback: Direct reachability check of https://status.adyen.com/
    const pageRes = await fetchWithTimeout(ADYEN_STATUS_PAGE_URL, 8000);
    if (pageRes.ok) {
      return res.json({
        status: 'healthy',
        headline: 'Adyen is Healthy',
        detail: 'Adyen platform status portal is reachable and operational.',
        source: 'adyen-status',
        services: buildDefaultAdyenServices(),
        activeEvents: [],
        notices: [],
        checkedAt: new Date().toISOString(),
      });
    }

    return res.status(502).json({ error: `Adyen status returned HTTP ${pageRes.status}` });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Upstream fetch failed';
    return res.status(502).json({ error: detail });
  }
}

const APPLE_TRACKED_SERVICES: ReadonlyArray<string> = [
  'Apple Pay',
  'App Store',
  'Mac App Store',
  'Apple Account',
  'Apple Account Card',
  'Apple Business',
  'Apple Card',
  'iCloud Account & Sign In',
  'Apple Cash',
  'Sign in with Apple',
  'Identity - Drivers License or ID',
  'iOS Device Activation',
  'iTunes Store',
  'Wallet',
];

interface AppleSystemStatusEventRaw {
  eventStatus?: string;
  statusType?: string;
  message?: string;
}

interface AppleSystemStatusServiceRaw {
  serviceName?: string;
  events?: AppleSystemStatusEventRaw[];
}

function buildDefaultAppleServices() {
  return APPLE_TRACKED_SERVICES.map((name) => ({
    name,
    status: 'available' as const,
    statusLabel: 'Available',
    recentResolvedCount: 0,
  }));
}

async function handleAppleStatus(_req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');

  try {
    const apiRes = await fetchWithTimeout(APPLE_STATUS_JSONP_URL, 9000);
    if (apiRes.ok) {
      const rawText = (await apiRes.text()).trim();
      // Safely unwrap Apple's JSONP callback: jsonCallback({...});
      const jsonMatch = rawText.match(/^jsonCallback\(([\s\S]*)\);?$/);
      const jsonBody = jsonMatch ? jsonMatch[1] : rawText;
      const payload = JSON.parse(jsonBody) as { services?: AppleSystemStatusServiceRaw[] };

      if (Array.isArray(payload.services) && payload.services.length > 0) {
        const byLowerName = new Map<string, AppleSystemStatusServiceRaw>();
        for (const svc of payload.services) {
          if (svc && typeof svc.serviceName === 'string') {
            byLowerName.set(svc.serviceName.trim().toLowerCase(), svc);
          }
        }

        const services: Array<{
          name: string;
          status: 'available' | 'warning' | 'critical';
          statusLabel: string;
          recentResolvedCount: number;
        }> = [];
        const activeEvents: Array<{
          service: string;
          statusType: string;
          summary: string;
          severity: 'warning' | 'critical';
        }> = [];

        for (const trackedName of APPLE_TRACKED_SERVICES) {
          const matched = byLowerName.get(trackedName.toLowerCase());
          const events = Array.isArray(matched?.events) ? matched.events : [];

          let itemStatus: 'available' | 'warning' | 'critical' = 'available';
          let itemLabel = 'Available';
          let recentResolvedCount = 0;

          for (const ev of events) {
            if (!ev) continue;
            const evState = (ev.eventStatus || '').trim().toLowerCase();
            if (evState === 'resolved' || evState === 'completed') {
              recentResolvedCount += 1;
              continue;
            }

            const rawType = stripXmlToPlainText(ev.statusType || 'Issue').slice(0, 40) || 'Issue';
            const lowerType = rawType.toLowerCase();
            const isCritical =
              lowerType.includes('outage') ||
              lowerType.includes('unavailable') ||
              lowerType.includes('disruption') ||
              lowerType.includes('down');

            const rawMsg = stripXmlToPlainText(ev.message || '');
            const summary = rawMsg.length > 220 ? `${rawMsg.slice(0, 217)}...` : rawMsg;

            activeEvents.push({
              service: trackedName,
              statusType: rawType,
              summary,
              severity: isCritical ? 'critical' : 'warning',
            });

            if (isCritical) {
              itemStatus = 'critical';
              itemLabel = rawType;
            } else if (itemStatus !== 'critical') {
              itemStatus = 'warning';
              itemLabel = rawType;
            }
          }

          services.push({
            name: trackedName,
            status: itemStatus,
            statusLabel: itemLabel,
            recentResolvedCount,
          });
        }

        const availableCount = services.filter((s) => s.status === 'available').length;
        if (activeEvents.length === 0) {
          return res.json({
            status: 'healthy',
            headline: 'Apple Services are Healthy',
            detail: `All ${availableCount} monitored Apple services are currently available.`,
            source: 'apple-systemstatus',
            totalAppleServices: payload.services.length,
            services,
            activeEvents: [],
            checkedAt: new Date().toISOString(),
          });
        }

        const hasCritical = activeEvents.some((ev) => ev.severity === 'critical');
        return res.json({
          status: hasCritical ? 'critical' : 'warning',
          headline: hasCritical
            ? 'Apple Services are Not Healthy'
            : 'Apple Services are Degraded',
          detail: `${activeEvents.length} active Apple service issue${activeEvents.length === 1 ? '' : 's'} reported across monitored services.`,
          source: 'apple-systemstatus',
          totalAppleServices: payload.services.length,
          services,
          activeEvents,
          checkedAt: new Date().toISOString(),
        });
      }
    }

    // Fallback: reachability check of https://www.apple.com/support/systemstatus/
    const pageRes = await fetchWithTimeout(APPLE_STATUS_PAGE_URL, 8000);
    if (pageRes.ok) {
      return res.json({
        status: 'healthy',
        headline: 'Apple Services are Healthy',
        detail: 'Apple System Status portal is reachable.',
        source: 'apple-systemstatus',
        totalAppleServices: 0,
        services: buildDefaultAppleServices(),
        activeEvents: [],
        checkedAt: new Date().toISOString(),
      });
    }

    return res.status(502).json({ error: `Apple System Status returned HTTP ${pageRes.status}` });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Upstream fetch failed';
    return res.status(502).json({ error: detail });
  }
}

interface GitHubIncidentRaw {
  name?: string;
  status?: string;
  impact?: string;
  incident_updates?: Array<{
    body?: string;
  }>;
}

function mapGitHubComponentStatus(rawStatus: string | undefined): {
  status: 'operational' | 'warning' | 'critical';
  statusLabel: string;
} {
  const s = (rawStatus || 'operational').trim().toLowerCase();
  if (s === 'major_outage') {
    return { status: 'critical', statusLabel: 'Major Outage' };
  }
  if (s === 'partial_outage') {
    return { status: 'warning', statusLabel: 'Partial Outage' };
  }
  if (s === 'degraded_performance') {
    return { status: 'warning', statusLabel: 'Degraded Performance' };
  }
  if (s === 'under_maintenance') {
    return { status: 'warning', statusLabel: 'Under Maintenance' };
  }
  return { status: 'operational', statusLabel: 'Operational' };
}

async function handleGitHubStatus(_req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');

  try {
    const apiRes = await fetchWithTimeout(GITHUB_SUMMARY_API, 9000);
    if (apiRes.ok) {
      const payload = (await apiRes.json()) as {
        status?: { indicator?: string; description?: string };
        components?: StatuspageComponent[];
        incidents?: GitHubIncidentRaw[];
      };

      const rawComponents = Array.isArray(payload.components) ? payload.components : [];
      const components = rawComponents
        .filter(
          (c) =>
            c &&
            typeof c.name === 'string' &&
            !c.name.toLowerCase().includes('visit www.githubstatus.com')
        )
        .map((c) => {
          const mapped = mapGitHubComponentStatus(c.status);
          return {
            name: stripXmlToPlainText(c.name).slice(0, 80),
            status: mapped.status,
            statusLabel: mapped.statusLabel,
          };
        });

      const rawIncidents = Array.isArray(payload.incidents) ? payload.incidents : [];
      const activeEvents: Array<{
        title: string;
        impact: string;
        summary: string;
        severity: 'warning' | 'critical';
      }> = [];

      for (const inc of rawIncidents) {
        if (!inc) continue;
        const incState = (inc.status || '').trim().toLowerCase();
        if (incState === 'resolved' || incState === 'postmortem') continue;

        const impact = (inc.impact || 'minor').trim().toLowerCase();
        const isCritical = impact === 'critical' || impact === 'major';
        const title = stripXmlToPlainText(inc.name || 'GitHub Service Incident').slice(0, 140);
        const latestBody = stripXmlToPlainText(inc.incident_updates?.[0]?.body || '');
        const summary = latestBody.length > 220 ? `${latestBody.slice(0, 217)}...` : latestBody;
        const impactLabel = impact.charAt(0).toUpperCase() + impact.slice(1);

        activeEvents.push({
          title,
          impact: impactLabel,
          summary,
          severity: isCritical ? 'critical' : 'warning',
        });
      }

      const indicator = (payload.status?.indicator || 'none').trim().toLowerCase();
      const hasCriticalComp = components.some((c) => c.status === 'critical');
      const hasWarningComp = components.some((c) => c.status === 'warning');
      const hasCriticalEvent = activeEvents.some((ev) => ev.severity === 'critical');

      let overallStatus: 'healthy' | 'warning' | 'critical' = 'healthy';
      if (indicator === 'critical' || indicator === 'major' || hasCriticalComp || hasCriticalEvent) {
        overallStatus = 'critical';
      } else if (
        indicator === 'minor' ||
        indicator === 'maintenance' ||
        hasWarningComp ||
        activeEvents.length > 0
      ) {
        overallStatus = 'warning';
      }

      const operationalCount = components.filter((c) => c.status === 'operational').length;
      const affectedCount = components.length - operationalCount;
      const officialDescription = stripXmlToPlainText(payload.status?.description || '').slice(0, 140);

      let headline = 'GitHub is Healthy';
      let detail =
        components.length > 0
          ? `All ${operationalCount} GitHub services are currently operational.`
          : officialDescription || 'All Systems Operational.';

      if (overallStatus === 'critical') {
        headline = 'GitHub is Not Healthy';
        detail =
          affectedCount > 0
            ? `${affectedCount} of ${components.length} GitHub services experiencing disruption.`
            : officialDescription || 'Major service outage reported on GitHub Status.';
      } else if (overallStatus === 'warning') {
        headline = 'GitHub is Degraded';
        detail =
          affectedCount > 0
            ? `${affectedCount} of ${components.length} GitHub service${affectedCount === 1 ? '' : 's'} degraded or under maintenance.`
            : officialDescription || 'Minor service degradation reported on GitHub Status.';
      }

      return res.json({
        status: overallStatus,
        headline,
        detail,
        source: 'github-status',
        components,
        activeEvents,
        checkedAt: new Date().toISOString(),
      });
    }

    // Fallback: direct reachability check of https://www.githubstatus.com/
    const pageRes = await fetchWithTimeout(GITHUB_STATUS_PAGE_URL, 8000);
    if (pageRes.ok) {
      return res.json({
        status: 'healthy',
        headline: 'GitHub is Healthy',
        detail: 'GitHub Status portal is reachable.',
        source: 'github-status',
        components: [],
        activeEvents: [],
        checkedAt: new Date().toISOString(),
      });
    }

    return res.status(502).json({ error: `GitHub Status returned HTTP ${pageRes.status}` });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Upstream fetch failed';
    return res.status(502).json({ error: detail });
  }
}

const GOOGLEPAY_TRACKED_APIS: ReadonlyArray<{ id: string; name: string }> = [
  { id: 'ysjrW16mRkn28ar3xu89', name: 'Android CreateButton API' },
  { id: 'Upmp6QTyhKCtntp3Mrqb', name: 'Android IsReadyToPay API' },
  { id: 'JZiHn3FVCMuAamFNtQjL', name: 'Android LoadPaymentData API' },
  { id: 'br7cWKC9HvAxZQ4obTFi', name: 'Secure Payment Authentication (SPA)' },
  { id: 'NDcMzt4hLJNS3z4akyWG', name: 'Web CreateButton API' },
  { id: 'qreuYSJudEd24VXcVA3w', name: 'Web IsReadyToPay API' },
  { id: 'a2B2VzCeVnok5ovofDE3', name: 'Web LoadPaymentData API' },
];

interface GooglePayIncidentRaw {
  end?: string | null;
  status_impact?: string;
  severity?: string;
  external_desc?: string;
  affected_products?: Array<{ id?: string; title?: string }>;
  most_recent_update?: {
    status?: string;
    text?: string;
  };
}

function buildDefaultGooglePayServices() {
  return GOOGLEPAY_TRACKED_APIS.map((api) => ({
    id: api.id,
    name: api.name,
    status: 'available' as 'available' | 'warning' | 'critical',
    statusLabel: 'Available',
  }));
}

async function handleGooglePayStatus(_req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');

  try {
    const [incidentsRes, productsRes] = await Promise.all([
      fetchWithTimeout(GOOGLEPAY_INCIDENTS_API, 9000).catch(() => null),
      fetchWithTimeout(GOOGLEPAY_PRODUCTS_API, 9000).catch(() => null),
    ]);

    if (incidentsRes && incidentsRes.ok) {
      const incidents = (await incidentsRes.json()) as GooglePayIncidentRaw[];
      if (Array.isArray(incidents)) {
        const services = buildDefaultGooglePayServices();

        // Optional: enrich canonical product titles from products.json if available
        if (productsRes && productsRes.ok) {
          try {
            const prodJson = (await productsRes.json()) as {
              products?: Array<{ id?: string; title?: string }>;
            };
            if (Array.isArray(prodJson.products)) {
              const titleById = new Map<string, string>();
              for (const p of prodJson.products) {
                if (p && typeof p.id === 'string' && typeof p.title === 'string') {
                  titleById.set(p.id, stripXmlToPlainText(p.title).slice(0, 80));
                }
              }
              for (const svc of services) {
                const liveTitle = titleById.get(svc.id);
                if (liveTitle) svc.name = liveTitle;
              }
            }
          } catch {
            // Keep default tracked API names
          }
        }

        const activeEvents: Array<{
          service: string;
          statusType: string;
          summary: string;
          severity: 'warning' | 'critical';
        }> = [];

        for (const inc of incidents) {
          if (!inc) continue;
          const latestStatus = (inc.most_recent_update?.status || '').trim().toUpperCase();
          // Skip resolved incidents (has end timestamp or latest status is AVAILABLE)
          if (inc.end || latestStatus === 'AVAILABLE') continue;

          const impact = (latestStatus || inc.status_impact || 'SERVICE_DISRUPTION')
            .trim()
            .toUpperCase();
          const isCritical = impact === 'SERVICE_OUTAGE';
          const statusLabel =
            impact === 'SERVICE_OUTAGE'
              ? 'Service Outage'
              : impact === 'SERVICE_INFORMATION'
              ? 'Service Information'
              : 'Service Disruption';

          const affected = Array.isArray(inc.affected_products) ? inc.affected_products : [];
          const affectedIds = new Set(
            affected.map((p) => (p?.id || '').trim()).filter(Boolean)
          );
          const affectedTitles = new Set(
            affected.map((p) => (p?.title || '').trim().toLowerCase()).filter(Boolean)
          );

          const matchedNames: string[] = [];
          for (const svc of services) {
            if (affectedIds.has(svc.id) || affectedTitles.has(svc.name.toLowerCase())) {
              matchedNames.push(svc.name);
              if (isCritical) {
                svc.status = 'critical';
                svc.statusLabel = statusLabel;
              } else if (svc.status !== 'critical') {
                svc.status = 'warning';
                svc.statusLabel = statusLabel;
              }
            }
          }

          const rawText = stripXmlToPlainText(
            inc.most_recent_update?.text || inc.external_desc || ''
          );
          const summary = rawText.length > 220 ? `${rawText.slice(0, 217)}...` : rawText;

          activeEvents.push({
            service: matchedNames.length > 0 ? matchedNames.join(', ') : 'Google Pay APIs',
            statusType: statusLabel,
            summary,
            severity: isCritical ? 'critical' : 'warning',
          });
        }

        const availableCount = services.filter((s) => s.status === 'available').length;
        if (activeEvents.length === 0) {
          return res.json({
            status: 'healthy',
            headline: 'GooglePay is Healthy',
            detail: `All ${availableCount} Google Pay APIs are currently available.`,
            source: 'googlepay-status',
            services,
            activeEvents: [],
            checkedAt: new Date().toISOString(),
          });
        }

        const hasCritical = activeEvents.some((ev) => ev.severity === 'critical');
        return res.json({
          status: hasCritical ? 'critical' : 'warning',
          headline: hasCritical ? 'GooglePay is Not Healthy' : 'GooglePay is Degraded',
          detail: `${activeEvents.length} active Google Pay API incident${activeEvents.length === 1 ? '' : 's'} reported.`,
          source: 'googlepay-status',
          services,
          activeEvents,
          checkedAt: new Date().toISOString(),
        });
      }
    }

    // Fallback: direct reachability check of https://pay.google.com/status/
    const pageRes = await fetchWithTimeout(GOOGLEPAY_STATUS_PAGE_URL, 8000);
    if (pageRes.ok) {
      return res.json({
        status: 'healthy',
        headline: 'GooglePay is Healthy',
        detail: 'Google Pay Status portal is reachable.',
        source: 'googlepay-status',
        services: buildDefaultGooglePayServices(),
        activeEvents: [],
        checkedAt: new Date().toISOString(),
      });
    }

    return res.status(502).json({ error: `Google Pay Status returned HTTP ${pageRes.status}` });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Upstream fetch failed';
    return res.status(502).json({ error: detail });
  }
}

interface OpenTextIncidentRaw {
  id?: string;
  name?: string;
  status?: string;
  impact?: string;
  components?: Array<{ id?: string; name?: string }>;
  incident_updates?: Array<{ body?: string }>;
}

interface OpenTextMaintenanceRaw {
  id?: string;
  name?: string;
  status?: string;
  scheduled_for?: string;
  scheduled_until?: string;
  components?: Array<{ id?: string; name?: string }>;
}

function isUsOpenTextName(name: string): boolean {
  // Matches US, USA, US2..US99, .us., -US while excluding AUS (Australia)
  return /\bUS(?:A|\d+)?\b/i.test(name) || /\.us\./i.test(name) || /-US\d*\b/i.test(name);
}

async function handleOpenTextStatus(_req: Request, res: Response) {
  res.setHeader('Cache-Control', 'no-store');

  try {
    const apiRes = await fetchWithTimeout(OPENTEXT_SUMMARY_API, 10000);
    if (!apiRes.ok) {
      return res.status(502).json({ error: `OpenText Status API returned HTTP ${apiRes.status}` });
    }

    const payload = (await apiRes.json()) as {
      status?: { indicator?: string; description?: string };
      components?: StatuspageComponent[];
      incidents?: OpenTextIncidentRaw[];
      scheduled_maintenances?: OpenTextMaintenanceRaw[];
    };

    const rawComponents = Array.isArray(payload.components) ? payload.components : [];
    const usComponents = rawComponents
      .filter((c) => c && typeof c.name === 'string' && isUsOpenTextName(c.name))
      .map((c) => ({
        id: stripXmlToPlainText(c.id || '').slice(0, 64),
        name: stripXmlToPlainText(c.name).slice(0, 140),
        status: stripXmlToPlainText(c.status || 'operational').toLowerCase().slice(0, 40),
      }));

    const usComponentIds = new Set(usComponents.map((c) => c.id).filter(Boolean));

    const rawIncidents = Array.isArray(payload.incidents) ? payload.incidents : [];
    const incidents = rawIncidents
      .filter((inc) => {
        if (!inc) return false;
        const incState = (inc.status || '').trim().toLowerCase();
        if (incState === 'resolved' || incState === 'postmortem') return false;
        if (typeof inc.name === 'string' && isUsOpenTextName(inc.name)) return true;
        const comps = Array.isArray(inc.components) ? inc.components : [];
        return comps.some(
          (c) =>
            (typeof c?.id === 'string' && usComponentIds.has(c.id)) ||
            (typeof c?.name === 'string' && isUsOpenTextName(c.name))
        );
      })
      .map((inc) => {
        const latestBody = stripXmlToPlainText(inc.incident_updates?.[0]?.body || '');
        return {
          id: stripXmlToPlainText(inc.id || '').slice(0, 64),
          name: stripXmlToPlainText(inc.name || 'OpenText US Incident').slice(0, 140),
          status: stripXmlToPlainText(inc.status || 'investigating').slice(0, 40),
          impact: stripXmlToPlainText(inc.impact || 'minor').slice(0, 40),
          summary: latestBody.length > 220 ? `${latestBody.slice(0, 217)}...` : latestBody,
        };
      });

    const rawMaintenances = Array.isArray(payload.scheduled_maintenances)
      ? payload.scheduled_maintenances
      : [];
    const scheduled_maintenances = rawMaintenances
      .filter((m) => {
        if (!m) return false;
        const mState = (m.status || '').trim().toLowerCase();
        if (mState === 'completed') return false;
        if (typeof m.name === 'string' && isUsOpenTextName(m.name)) return true;
        const comps = Array.isArray(m.components) ? m.components : [];
        return comps.some(
          (c) =>
            (typeof c?.id === 'string' && usComponentIds.has(c.id)) ||
            (typeof c?.name === 'string' && isUsOpenTextName(c.name))
        );
      })
      .map((m) => ({
        id: stripXmlToPlainText(m.id || '').slice(0, 64),
        name: stripXmlToPlainText(m.name || 'Scheduled Maintenance').slice(0, 160),
        status: stripXmlToPlainText(m.status || 'scheduled').slice(0, 40),
        scheduled_for: typeof m.scheduled_for === 'string' ? m.scheduled_for : '',
        scheduled_until: typeof m.scheduled_until === 'string' ? m.scheduled_until : '',
      }));

    const hasMajor =
      usComponents.some((c) => c.status === 'major_outage') ||
      incidents.some((inc) => {
        const imp = inc.impact.toLowerCase();
        return imp === 'critical' || imp === 'major';
      });
    const hasDegraded =
      usComponents.some(
        (c) =>
          c.status === 'partial_outage' ||
          c.status === 'degraded_performance' ||
          c.status === 'under_maintenance'
      ) || incidents.length > 0;

    const overallStatus: 'healthy' | 'warning' | 'critical' = hasMajor
      ? 'critical'
      : hasDegraded
      ? 'warning'
      : 'healthy';

    const operationalCount = usComponents.filter((c) => c.status === 'operational').length;
    const affectedCount = usComponents.length - operationalCount;

    const headline =
      overallStatus === 'critical'
        ? 'OpenText US is Not Healthy'
        : overallStatus === 'warning'
        ? 'OpenText US is Degraded'
        : 'OpenText US is Healthy';

    const detail =
      overallStatus === 'healthy'
        ? `All ${operationalCount} US OpenText services are operational.`
        : `${affectedCount} of ${usComponents.length} US OpenText service${affectedCount === 1 ? '' : 's'} affected.`;

    const indicator = stripXmlToPlainText(payload.status?.indicator || 'none').slice(0, 40);
    const description = stripXmlToPlainText(
      payload.status?.description || 'All Systems Operational'
    ).slice(0, 140);

    return res.json({
      status: overallStatus,
      headline,
      detail,
      source: 'opentext-status-api',
      indicator,
      description,
      components: usComponents,
      incidents,
      scheduled_maintenances,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Upstream fetch failed';
    return res.status(502).json({ error: detail });
  }
}

async function startServer() {
  const app = express();

  app.get('/api/genesys-status', handleGenesysStatus);
  app.get('/api/guidewire-status', handleGuidewireStatus);
  app.get('/api/salesforce-status', handleSalesforceStatus);
  app.get('/api/tableau-status', handleTableauStatus);
  app.get('/api/mulesoft-status', handleMulesoftStatus);
  app.get('/api/aws-status', handleAwsStatus);
  app.get('/api/azure-status', handleAzureStatus);
  app.get('/api/microsoft365-status', handleMicrosoft365Status);
  app.get('/api/msentra-status', handleMsEntraStatus);
  app.get('/api/msteams-status', handleMsTeamsStatus);
  app.get('/api/outlook-status', handleOutlookStatus);
  app.get('/api/intune-status', handleIntuneStatus);
  app.get('/api/adyen-status', handleAdyenStatus);
  app.get('/api/apple-status', handleAppleStatus);
  app.get('/api/github-status', handleGitHubStatus);
  app.get('/api/googlepay-status', handleGooglePayStatus);
  app.get('/api/opentext-status', handleOpenTextStatus);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`ACE EdgeWatch server listening on http://${HOST}:${PORT}`);
  });
}

startServer();
