
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface Node extends d3.SimulationNodeDatum {
  id: string;
  group: number;
}

interface Link extends d3.SimulationLinkDatum<Node> {
  source: string;
  target: string;
  value: number;
}

const NetworkGraph: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = svgRef.current.clientWidth;
    const height = 400;

    const nodes: Node[] = [
      { id: 'Gateway', group: 1 },
      { id: 'Server-A', group: 2 },
      { id: 'Server-B', group: 2 },
      { id: 'DB-Main', group: 3 },
      { id: 'Firewall', group: 1 },
      { id: 'Endpoint-1', group: 4 },
      { id: 'Endpoint-2', group: 4 },
      { id: 'Endpoint-3', group: 4 },
    ];

    const links: Link[] = [
      { source: 'Gateway', target: 'Firewall', value: 5 },
      { source: 'Firewall', target: 'Server-A', value: 2 },
      { source: 'Firewall', target: 'Server-B', value: 2 },
      { source: 'Server-A', target: 'DB-Main', value: 3 },
      { source: 'Server-B', target: 'DB-Main', value: 3 },
      { source: 'Gateway', target: 'Endpoint-1', value: 1 },
      { source: 'Gateway', target: 'Endpoint-2', value: 1 },
      { source: 'Gateway', target: 'Endpoint-3', value: 1 },
    ];

    d3.select(svgRef.current).selectAll('*').remove();

    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    const simulation = d3.forceSimulation<Node>(nodes)
      .force('link', d3.forceLink<Node, Link>(links).id(d => d.id).distance(100))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2));

    const link = svg.append('g')
      .attr('stroke', '#374151')
      .attr('stroke-opacity', 0.6)
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke-width', d => Math.sqrt(d.value) * 2);

    const node = svg.append('g')
      .attr('stroke', '#fff')
      .attr('stroke-width', 1.5)
      .selectAll('circle')
      .data(nodes)
      .join('circle')
      .attr('r', 12)
      .attr('fill', d => {
        if (d.group === 1) return '#3b82f6';
        if (d.group === 2) return '#10b981';
        if (d.group === 3) return '#f59e0b';
        return '#ef4444';
      });

    node.append('title').text(d => d.id);

    const labels = svg.append('g')
      .selectAll('text')
      .data(nodes)
      .join('text')
      .attr('dy', 25)
      .attr('text-anchor', 'middle')
      .attr('fill', '#9ca3af')
      .attr('font-size', '10px')
      .text(d => d.id);

    simulation.on('tick', () => {
      link
        .attr('x1', d => (d.source as any).x)
        .attr('y1', d => (d.source as any).y)
        .attr('x2', d => (d.target as any).x)
        .attr('y2', d => (d.target as any).y);

      node
        .attr('cx', d => d.x!)
        .attr('cy', d => d.y!);

      labels
        .attr('x', d => d.x!)
        .attr('y', d => d.y!);
    });

    return () => simulation.stop();
  }, []);

  return (
    <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 h-[450px]">
      <h3 className="text-gray-300 font-medium mb-4 flex items-center gap-2">
        <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
        Live Network Topology
      </h3>
      <svg ref={svgRef} className="w-full h-[400px]" />
    </div>
  );
};

export default NetworkGraph;
