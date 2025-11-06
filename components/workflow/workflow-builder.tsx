import React, { useState, useCallback } from 'react';
import ReactFlow, {
  addEdge,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  Connection,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Save, Trash2 } from 'lucide-react';

// Node types
const nodeTypes = {
  task: TaskNode,
  decision: DecisionNode,
  integration: IntegrationNode,
};

// Initial nodes and edges
const initialNodes: Node[] = [
  {
    id: '1',
    type: 'task',
    data: { label: 'Start Task', description: 'Begin workflow process' },
    position: { x: 250, y: 5 },
  },
];

const initialEdges: Edge[] = [];

export function WorkflowBuilder() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [nodeName, setNodeName] = useState('');
  const [nodeDescription, setNodeDescription] = useState('');
  const [selectedNodeType, setSelectedNodeType] = useState('task');
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({
      ...params,
      animated: true,
      style: { stroke: '#555' },
      markerEnd: {
        type: MarkerType.ArrowClosed,
      },
    }, eds)),
    [setEdges]
  );

  const addNode = () => {
    if (!nodeName) return;
    
    const newNode = {
      id: (nodes.length + 1).toString(),
      type: selectedNodeType,
      data: { label: nodeName, description: nodeDescription },
      position: {
        x: Math.random() * 300 + 50,
        y: Math.random() * 300 + 50,
      },
    };
    
    setNodes((nds) => nds.concat(newNode));
    setNodeName('');
    setNodeDescription('');
  };

  const onNodeClick = (_: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
    setNodeName(node.data.label);
    setNodeDescription(node.data.description || '');
  };

  const updateSelectedNode = () => {
    if (!selectedNode) return;
    
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === selectedNode.id) {
          return {
            ...node,
            data: {
              ...node.data,
              label: nodeName,
              description: nodeDescription,
            },
          };
        }
        return node;
      })
    );
    
    setSelectedNode(null);
    setNodeName('');
    setNodeDescription('');
  };

  const deleteSelectedNode = () => {
    if (!selectedNode) return;
    
    setNodes((nds) => nds.filter((node) => node.id !== selectedNode.id));
    setEdges((eds) => eds.filter(
      (edge) => edge.source !== selectedNode.id && edge.target !== selectedNode.id
    ));
    
    setSelectedNode(null);
    setNodeName('');
    setNodeDescription('');
  };

  const saveWorkflow = () => {
    const workflow = {
      nodes,
      edges,
      name: 'My Workflow',
      created: new Date().toISOString(),
    };
    
    console.log('Saving workflow:', workflow);
    // In a real app, this would save to backend
    alert('Workflow saved successfully!');
  };

  return (
    <div className="flex h-full">
      <div className="w-3/4 h-full">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          fitView
        >
          <Controls />
          <MiniMap />
          <Background color="#f8f8f8" gap={12} size={1} />
        </ReactFlow>
      </div>
      <div className="w-1/4 p-4 border-l border-gray-200 dark:border-gray-800">
        <Card>
          <CardHeader>
            <CardTitle>
              {selectedNode ? 'Edit Node' : 'Add New Node'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {!selectedNode && (
                <div className="space-y-2">
                  <Label htmlFor="nodeType">Node Type</Label>
                  <select
                    id="nodeType"
                    value={selectedNodeType}
                    onChange={(e) => setSelectedNodeType(e.target.value)}
                    className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-700"
                  >
                    <option value="task">Task</option>
                    <option value="decision">Decision</option>
                    <option value="integration">Integration</option>
                  </select>
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="nodeName">Name</Label>
                <Input
                  id="nodeName"
                  value={nodeName}
                  onChange={(e) => setNodeName(e.target.value)}
                  placeholder="Enter node name"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="nodeDescription">Description</Label>
                <Input
                  id="nodeDescription"
                  value={nodeDescription}
                  onChange={(e) => setNodeDescription(e.target.value)}
                  placeholder="Enter description"
                />
              </div>
              
              <div className="flex justify-between">
                {selectedNode ? (
                  <>
                    <Button onClick={updateSelectedNode}>
                      Update
                    </Button>
                    <Button variant="destructive" onClick={deleteSelectedNode}>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </>
                ) : (
                  <Button onClick={addNode}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Node
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Button 
          className="w-full mt-4" 
          variant="default" 
          onClick={saveWorkflow}
        >
          <Save className="h-4 w-4 mr-2" />
          Save Workflow
        </Button>
      </div>
    </div>
  );
}

// Custom node components
function TaskNode({ data }: { data: { label: string; description?: string } }) {
  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-white dark:bg-gray-800 border-2 border-blue-500">
      <div className="font-bold">{data.label}</div>
      {data.description && (
        <div className="text-xs text-gray-500 dark:text-gray-400">{data.description}</div>
      )}
    </div>
  );
}

function DecisionNode({ data }: { data: { label: string; description?: string } }) {
  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-white dark:bg-gray-800 border-2 border-yellow-500">
      <div className="font-bold">{data.label}</div>
      {data.description && (
        <div className="text-xs text-gray-500 dark:text-gray-400">{data.description}</div>
      )}
    </div>
  );
}

function IntegrationNode({ data }: { data: { label: string; description?: string } }) {
  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-white dark:bg-gray-800 border-2 border-green-500">
      <div className="font-bold">{data.label}</div>
      {data.description && (
        <div className="text-xs text-gray-500 dark:text-gray-400">{data.description}</div>
      )}
    </div>
  );
}