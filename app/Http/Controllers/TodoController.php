<?php

namespace App\Http\Controllers;

use App\Models\Todo;
use Illuminate\Http\Request;

class TodoController extends Controller
{
    // Get all todos
    public function index()
    {
        $todos = Todo::orderBy('created_at', 'desc')->get();
        return response()->json($todos);
    }

    // Create new todo
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'deadline' => 'required|date',
            'status' => 'string|in:todo,inprogress,done'
        ]);

        $todo = Todo::create($validated);
        return response()->json($todo, 201);
    }

    // Update todo status
    public function updateStatus(Request $request, $id)
    {
        $todo = Todo::findOrFail($id);
        
        $validated = $request->validate([
            'status' => 'required|in:todo,inprogress,done'
        ]);

        $todo->update($validated);
        return response()->json($todo);
    }

    // Update todo deadline
    public function updateDeadline(Request $request, $id)
    {
        $todo = Todo::findOrFail($id);
        
        $validated = $request->validate([
            'deadline' => 'required|date'
        ]);

        $todo->update($validated);
        return response()->json($todo);
    }

    // Delete todo
    public function destroy($id)
    {
        $todo = Todo::findOrFail($id);
        $todo->delete();
        return response()->json(['message' => 'Todo deleted successfully']);
    }

    public function update(Request $request, $id)
{
    $todo = Todo::findOrFail($id);
    
    $validated = $request->validate([
        'title' => 'required|string|max:255',
        'description' => 'required|string',
        'deadline' => 'required|date'
    ]);

    $todo->update($validated);
    return response()->json($todo);
}
}