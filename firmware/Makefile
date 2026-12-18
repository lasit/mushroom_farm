# Build and run the PC-side checks of the fruiting-room program.
#   make test       rule tests (tests/test_rules.cpp)
#   make sim        closed-loop: every scenario in the room model, with this program as the controller
#   make all        both
CXX ?= g++
CXXFLAGS ?= -std=c++17 -O2 -Wall -Wextra -Werror
LOGIC = lib/FarmLogic/src/FarmLogic.cpp
HDR = lib/FarmLogic/src/FarmLogic.h
BUILD = build

all: test sim

$(BUILD):
	mkdir -p $(BUILD)

$(BUILD)/test_rules: tests/test_rules.cpp $(LOGIC) $(HDR) | $(BUILD)
	$(CXX) $(CXXFLAGS) -o $@ tests/test_rules.cpp $(LOGIC)

$(BUILD)/sim_bridge: sim/bridge.cpp $(LOGIC) $(HDR) | $(BUILD)
	$(CXX) $(CXXFLAGS) -o $@ sim/bridge.cpp $(LOGIC)

test: $(BUILD)/test_rules
	./$(BUILD)/test_rules

sim: $(BUILD)/sim_bridge
	node sim/closed_loop.js --bridge $(BUILD)/sim_bridge

clean:
	rm -rf $(BUILD)

.PHONY: all test sim clean
