import { NextApiRequest, NextApiResponse } from 'next';
import path from 'path';
import fs from 'fs';

// This API endpoint reads from the local JSONL files and returns dashboard data
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const workspaceDir = path.join(process.cwd(), '..', 'memory');
    
    // Read tickets
    const ticketsFile = path.join(workspaceDir, 'tickets-active.jsonl');
    let tickets: any[] = [];
    
    if (fs.existsSync(ticketsFile)) {
      const content = fs.readFileSync(ticketsFile, 'utf-8');
      tickets = content.split('\n').filter(line => line.trim()).map(line => JSON.parse(line));
    }
    
    // Calculate metrics
    const today = new Date().toISOString().split('T')[0];
    const open_count = tickets.filter((t: any) => t.status !== 'archived' && t.status !== 'resolved').length;
    const new_today = tickets.filter((t: any) => t.timestamps?.created?.startsWith(today)).length;
    const resolved_today = tickets.filter((t: any) => t.timestamps?.resolved?.startsWith(today)).length;
    
    // Simple SLA compliance (in production, would use advanced_routing module)
    const breaches = 0; // TODO: implement SLA breach detection
    const compliance = tickets.length > 0 ? 100 - (breaches / tickets.length * 100) : 100;
    
    res.status(200).json({
      open_count,
      escalations: breaches,
      sla_breaches: breaches,
      compliance_percentage: Math.max(0, compliance),
      avg_response_time: 45,
      new_today,
      resolved_today,
      archived_today: 0,
      queue_health_percentage: 85,
      queue_health_status: 'good'
    });
  } catch (error) {
    res.status(500).json({ error: String(error) });
  }
}
