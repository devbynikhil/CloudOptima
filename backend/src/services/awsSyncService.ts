import {
  CostExplorerClient,
  GetCostAndUsageCommand,
} from "@aws-sdk/client-cost-explorer";
import {
  EC2Client,
  DescribeInstancesCommand,
  StopInstancesCommand,
  StartInstancesCommand,
} from "@aws-sdk/client-ec2";
import { RDSClient, DescribeDBInstancesCommand } from "@aws-sdk/client-rds";
import { logger } from "../utils/logger";

export type AwsCredentials = {
  accessKeyId: string;
  secretAccessKey: string;
  region?: string;
};

function clientConfig(creds: AwsCredentials) {
  return {
    region: creds.region || "us-east-1",
    credentials: {
      accessKeyId: creds.accessKeyId,
      secretAccessKey: creds.secretAccessKey,
    },
  } as const;
}

export async function fetchCostDaily(
  creds: AwsCredentials,
  start: Date,
  end: Date,
) {
  const ce = new CostExplorerClient(clientConfig(creds));
  const cmd = new GetCostAndUsageCommand({
    TimePeriod: {
      Start: start.toISOString().slice(0, 10),
      End: end.toISOString().slice(0, 10),
    },
    Granularity: "DAILY",
    Metrics: ["UnblendedCost"],
    GroupBy: [
      { Type: "DIMENSION", Key: "SERVICE" },
      { Type: "DIMENSION", Key: "REGION" },
    ],
  });
  const resp = await ce.send(cmd);
  const results: Array<{
    time: Date;
    amount: number;
    service: string;
    region: string;
  }> = [];
  for (const period of resp.ResultsByTime || []) {
    const date = new Date(period.TimePeriod?.Start || start);
    for (const group of period.Groups || []) {
      const amount = Number(group.Metrics?.UnblendedCost?.Amount || 0);
      const [service, region] = group.Keys || ["unknown", "global"];
      results.push({ time: date, amount, service, region });
    }
  }
  return results;
}

export async function fetchResources(creds: AwsCredentials) {
  const ec2 = new EC2Client(clientConfig(creds));
  const instances: Array<{
    resourceId: string;
    type: string;
    region?: string;
    state?: string;
    specs?: any;
    tags?: Record<string, string>;
    est?: number;
  }> = [];
  const volumes: typeof instances = [];
  const rdsInstances: typeof instances = [];

  try {
    const res = await ec2.send(new DescribeInstancesCommand({}));
    for (const r of res.Reservations || []) {
      for (const i of r.Instances || []) {
        instances.push({
          resourceId: i.InstanceId || "unknown",
          type: i.InstanceType || "ec2",
          region: ec2.config.region as string,
          state: i.State?.Name,
          specs: {
            instanceType: i.InstanceType,
            vcpu: i.CpuOptions?.CoreCount,
          },
          tags: Object.fromEntries(
            (i.Tags || []).map((t) => [t.Key || "", t.Value || ""]),
          ),
          est: i.InstanceType?.toLowerCase().includes("large") ? 120 : 60,
        });
      }
    }
  } catch (err) {
    logger.warn({ err }, "EC2 fetch failed");
  }

  try {
    const volRes = await ec2.send(new DescribeInstancesCommand({}));
    // Using instance data only; real EBS call would be DescribeVolumes. Keep minimal for now.
  } catch (err) {
    logger.warn({ err }, "EBS fetch skipped");
  }

  try {
    const rds = new RDSClient(clientConfig(creds));
    const dbRes = await rds.send(new DescribeDBInstancesCommand({}));
    for (const db of dbRes.DBInstances || []) {
      rdsInstances.push({
        resourceId: db.DBInstanceIdentifier || "rds-unknown",
        type: "rds",
        region: rds.config.region as string,
        state: db.DBInstanceStatus,
        specs: { engine: db.Engine, class: db.DBInstanceClass },
        tags: {},
        est: 150,
      });
    }
  } catch (err) {
    logger.warn({ err }, "RDS fetch failed");
  }

  return [...instances, ...volumes, ...rdsInstances];
}

export async function stopInstance(creds: AwsCredentials, instanceId: string) {
  const ec2 = new EC2Client(clientConfig(creds));
  await ec2.send(new StopInstancesCommand({ InstanceIds: [instanceId] }));
}

export async function startInstance(creds: AwsCredentials, instanceId: string) {
  const ec2 = new EC2Client(clientConfig(creds));
  await ec2.send(new StartInstancesCommand({ InstanceIds: [instanceId] }));
}
