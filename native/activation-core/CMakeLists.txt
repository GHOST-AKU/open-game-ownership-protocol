# Build and project wiring: settings here connect source files to the native desktop app.
# Use a CMake version that supports the features used by this build recipe.
cmake_minimum_required(VERSION 3.22)
# Name this native project and enable both C and C++ compilers.
project(ogop_native LANGUAGES C CXX)
# Compile our native code as C++17.
set(CMAKE_CXX_STANDARD 17)
# Require that standard instead of quietly falling back to an older one.
set(CMAKE_CXX_STANDARD_REQUIRED ON)
# Allow static-library objects to be linked into our final shared library.
set(CMAKE_POSITION_INDEPENDENT_CODE ON)
# Let CMake fetch the pinned dependency sources during configuration.
include(FetchContent)
# Prefer static dependencies; the final Godot extension is explicitly shared below.
set(BUILD_SHARED_LIBS OFF CACHE BOOL "" FORCE)
# Keep C++ exceptions available for named verification errors.
set(GODOTCPP_DISABLE_EXCEPTIONS OFF CACHE BOOL "" FORCE)
# Skip the dependency test targets in this application build.
set(JSON_BuildTests OFF CACHE BOOL "" FORCE)
# Skip dependency test binaries; they are not part of the game.
set(SECP256K1_BUILD_TESTS OFF CACHE BOOL "" FORCE)
# Skip the dependency exhaustive test binary too.
set(SECP256K1_BUILD_EXHAUSTIVE_TESTS OFF CACHE BOOL "" FORCE)
# Skip benchmarks in the delivered runtime.
set(SECP256K1_BUILD_BENCHMARK OFF CACHE BOOL "" FORCE)
# Enable Ethereum-style signer recovery, which grant verification needs.
set(SECP256K1_ENABLE_MODULE_RECOVERY ON CACHE BOOL "" FORCE)
# Link this crypto dependency into our library instead of shipping another shared file.
set(SECP256K1_DISABLE_SHARED ON CACHE BOOL "" FORCE)
# Disable optional crypto modules that this MVP does not call.
foreach(module ECDH EXTRAKEYS SCHNORRSIG MUSIG ELLSWIFT)
  set(SECP256K1_ENABLE_MODULE_${module} OFF CACHE BOOL "" FORCE)
endforeach()
# Generate bindings only for the Godot types listed in this small JSON profile.
set(GODOTCPP_BUILD_PROFILE "${CMAKE_CURRENT_SOURCE_DIR}/godot-build-profile.json" CACHE PATH "" FORCE)
# Skip dependency tests for the hashing helper.
set(ETHASH_TESTING OFF CACHE BOOL "" FORCE)
# Keep Keccak support without building the unused Ethash mining algorithm.
set(ETHASH_BUILD_ETHASH OFF CACHE BOOL "" FORCE)
# Pin the JSON dependency used to read and canonically write protocol objects.
FetchContent_Declare(json GIT_REPOSITORY https://github.com/nlohmann/json.git GIT_TAG v3.11.3 GIT_SHALLOW TRUE)
# Pin the curve library used for device signatures and recovered wallet addresses.
FetchContent_Declare(secp256k1 GIT_REPOSITORY https://github.com/bitcoin-core/secp256k1.git GIT_TAG v0.6.0 GIT_SHALLOW TRUE)
# Pin the dependency that supplies Ethereum Keccak hashing here.
FetchContent_Declare(ethash GIT_REPOSITORY https://github.com/chfast/ethash.git GIT_TAG v1.1.0 GIT_SHALLOW TRUE)
# Pin the available 4.5 binding API, usable by the 4.6 runtime; no 4.6-only C++ APIs.
FetchContent_Declare(godot_cpp GIT_REPOSITORY https://github.com/godotengine/godot-cpp.git GIT_TAG e83fd0904c13356ed1d4c3d09f8bb9132bdc6b77)
# Fetch and configure these dependencies before referencing their targets.
FetchContent_MakeAvailable(json secp256k1 ethash godot_cpp)
# The pinned bindings use realloc/free without a direct standard header.
# llvm-mingw does not supply those declarations through transitive includes.
if(WIN32 AND MINGW)
  target_compile_options(godot-cpp PRIVATE "$<$<COMPILE_LANGUAGE:CXX>:-include>" "$<$<COMPILE_LANGUAGE:CXX>:cstdlib>")
endif()
# Find secure randomness, SHA-256, and memory cleanup support.
find_package(OpenSSL REQUIRED)
# Find the HTTP client for the fixed local JSON-RPC endpoint.
find_package(CURL REQUIRED)
# Find the threading support used by the background verification worker.
find_package(Threads REQUIRED)
# Build the verification backend as a static library for the final extension.
add_library(ogop_activation STATIC src/crypto.cpp src/evidence.cpp src/activation.cpp)
# Make the ogop headers available to the backend and its callers.
target_include_directories(ogop_activation PUBLIC include)
# Link parsing, signatures, hashing, HTTP, and worker support.
target_link_libraries(ogop_activation PUBLIC nlohmann_json::nlohmann_json secp256k1 ethash::keccak OpenSSL::Crypto CURL::libcurl Threads::Threads)
# On Windows, add the system library used for current-user DPAPI storage.
if(WIN32)
  target_link_libraries(ogop_activation PUBLIC crypt32)
endif()
# Build one DLL or shared object containing both the game rules and authorization backend.
add_library(ogop_blocks SHARED ../../games/tetris/native/authorized_game_session.cpp ../../games/tetris/native/register_types.cpp)
# Connect the game session to our backend and Godot bindings.
target_link_libraries(ogop_blocks PRIVATE ogop_activation godot-cpp)
# Use the filename expected by ogop.gdextension, without an extra lib prefix.
set_target_properties(ogop_blocks PROPERTIES PREFIX "" OUTPUT_NAME "ogop_blocks"
  # Place the Linux shared library where Godot expects to load it.
  LIBRARY_OUTPUT_DIRECTORY "${CMAKE_CURRENT_SOURCE_DIR}/../../games/tetris/bin"
  # Place the Windows DLL in the same project bin folder.
  RUNTIME_OUTPUT_DIRECTORY "${CMAKE_CURRENT_SOURCE_DIR}/../../games/tetris/bin")
# Use the same destination for each multi-configuration build flavor.
foreach(configuration DEBUG RELEASE RELWITHDEBINFO MINSIZEREL)
  set_target_properties(ogop_blocks PROPERTIES RUNTIME_OUTPUT_DIRECTORY_${configuration} "${CMAKE_CURRENT_SOURCE_DIR}/../../games/tetris/bin"
    LIBRARY_OUTPUT_DIRECTORY_${configuration} "${CMAKE_CURRENT_SOURCE_DIR}/../../games/tetris/bin")
endforeach()
