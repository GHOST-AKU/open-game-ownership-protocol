// SPDX-License-Identifier: Apache-2.0
// THE GODOT DOORBELL: register the native class when the engine loads this library.
// The entry symbol must match ogop.gdextension exactly, or the engine cannot find us.

// Make these declarations available to the module below.
#include "authorized_game_session.h"
// Use this Godot binding type to communicate with the engine.
#include <godot_cpp/core/defs.hpp>
// Use this Godot binding type to communicate with the engine.
#include <godot_cpp/godot.hpp>
// Give this frequently used type a short local name.
using namespace godot;
// Register our class at Godot's scene initialization stage.
void initialize_ogop(ModuleInitializationLevel level)
{
    if (level == MODULE_INITIALIZATION_LEVEL_SCENE)
        // Register the native session only at the supported engine initialization stage.
        ClassDB::register_class<AuthorizedGameSession>();
}
// Provide the matching unload callback; there is no extra global state here.
void uninitialize_ogop(ModuleInitializationLevel)
{
}
extern "C" GDExtensionBool GDE_EXPORT ogop_library_init(GDExtensionInterfaceGetProcAddress address,
                                                        const GDExtensionClassLibraryPtr library,
                                                        GDExtensionInitialization *initialization)
{
    // Wrap the engine entry data used to initialize this extension.
    GDExtensionBinding::InitObject object(address, library, initialization);
    // Connect the class-registration callback to the extension lifecycle.
    object.register_initializer(initialize_ogop);
    // Connect the matching unload callback for orderly cleanup.
    object.register_terminator(uninitialize_ogop);
    // Wait for the scene stage before exposing scene-level native classes.
    object.set_minimum_library_initialization_level(MODULE_INITIALIZATION_LEVEL_SCENE);
    return object.init();
}
