// calculateSubnets.ts
import type { SubnetResult } from './SubnetResult';
const calculateSubnetAddress = (ipParts: any[], offset: number) => {
  const binaryIP = ipParts.reduce((acc: number, part: number) => (acc << 8) + part, 0) + offset;
  return [24, 16, 8, 0].map(shift => (binaryIP >> shift) & 255);
};

const calculateSubnetMask = (prefixSize: number) => {
  const mask = [];
  for (let i = 0; i < 4; i++) {
    const n = Math.min(prefixSize, 8);
    mask.push((-1 << (8 - n)) & 255);
    prefixSize -= n;
  }
  return mask;
};

const calculateBroadcastAddress = (subnetAddress: any[], prefixSize: number) => {
  const maskBits = 32 - prefixSize;
  const binarySubnet = subnetAddress.reduce((acc: number, part: number) => (acc << 8) + part, 0);
  const binaryBroadcast = binarySubnet | (Math.pow(2, maskBits) - 1);
  return [24, 16, 8, 0].map(shift => (binaryBroadcast >> shift) & 255);
};

const calculateSubnets = (networkAddress: string, prefix: string, desiredSubnets: number): SubnetResult[] => {
  const ipParts = networkAddress.split('.').map(part => parseInt(part, 10));
  const initialPrefixSize = parseInt(prefix, 10);
  let subnetCount = Math.pow(2, Math.ceil(Math.log(desiredSubnets) / Math.log(2))); // 원하는 서브넷 개수를 2의 거듭제곱으로 조정
  let newPrefixSize = initialPrefixSize + Math.log2(subnetCount); // 새로운 프리픽스 크기 계산
  const subnets = [];
  
  for (let i = 0; i < subnetCount; i++) {
    const offset = i * Math.pow(2, 32 - newPrefixSize);
    const subnetAddress = calculateSubnetAddress(ipParts, offset);
    const subnetMask = calculateSubnetMask(newPrefixSize);
    const broadcastAddress = calculateBroadcastAddress(subnetAddress, newPrefixSize);
    
    subnets.push({
      networkAddress: subnetAddress.join('.'),
      prefixSize: newPrefixSize,
      subnetMask: subnetMask.join('.'),
      broadcastAddress: broadcastAddress.join('.'),
    });
  }
  return subnets;
};

export const calculateSubnetsBySubnetCount = (networkAddress: string, prefix: string, desiredSubnets: number): SubnetResult[] => {
  return calculateSubnets(networkAddress, prefix, desiredSubnets);
};

export const calculateSubnetsByHostCount = (networkAddress: string, prefix: string, desiredHosts: number): SubnetResult[] => {
  const parent = Number(prefix);
  const octets = networkAddress.split('.');
  if (!/^(0|[1-9]\d?)$/.test(prefix) || parent > 32 || octets.length !== 4 ||
      octets.some(s => !/^(0|[1-9]\d{0,2})$/.test(s) || Number(s) > 255)) {
    throw new RangeError('올바른 IPv4 네트워크 주소와 접두사를 입력하세요.');
  }
  const size = 2 ** (32 - parent);
  const address = octets.reduce((n, part) => n * 256 + Number(part), 0);
  if (address % size !== 0) {
    throw new RangeError('입력한 접두사에 맞는 네트워크 시작 주소를 입력하세요.');
  }
  if (!Number.isSafeInteger(desiredHosts) || desiredHosts < 1) {
    throw new RangeError('서브넷당 호스트 수는 1 이상의 정수여야 합니다.');
  }
  // Reserve the network and broadcast addresses in each child subnet.
  if (desiredHosts + 2 > size) {
    throw new RangeError('입력한 네트워크에 필요한 호스트를 모두 담을 수 없습니다.');
  }
  const blockSize = 2 ** Math.ceil(Math.log2(desiredHosts + 2));
  const requiredSubnets = size / blockSize;
  // The current UI renders every block at once.
  if (requiredSubnets > 16384) {
    throw new RangeError('결과가 16,384개를 초과합니다. 더 작은 네트워크로 나눠 주세요.');
  }
  return calculateSubnets(networkAddress, prefix, requiredSubnets);
};
