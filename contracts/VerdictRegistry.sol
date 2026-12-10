// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title Ticker Court VerdictRegistry
/// @notice Immutable public record of Ticker Court verdicts, juror badges and
///         treasury votes on Base Sepolia (testnet). No funds are held, no
///         function is payable, there is no owner and no way to edit or
///         delete a recorded verdict.
contract VerdictRegistry {
    struct Verdict {
        string caseId;
        string ticker;
        string charge;
        uint16 guiltyBps; // 0..10000
        string verdict; // e.g. "GUILTY" / "ACQUITTED"
        address recorder;
        uint256 recordedAt;
    }

    Verdict[] private _verdicts;
    mapping(bytes32 => uint256) private _verdictIndex; // caseHash -> index + 1
    mapping(bytes32 => bool) private _badgeClaimed; // hash(caseId, juror)
    mapping(bytes32 => bool) private _treasuryVoted; // hash(caseId, voter)
    mapping(bytes32 => uint256) public badgeCount; // caseHash -> badges
    mapping(bytes32 => mapping(bytes32 => uint256)) public treasuryVotes; // caseHash -> choiceHash -> votes

    event VerdictRecorded(
        string caseId,
        string ticker,
        uint16 guiltyBps,
        string verdict,
        address indexed recorder,
        uint256 recordedAt
    );
    event JurorBadgeClaimed(string caseId, address indexed juror, uint256 claimedAt);
    event TreasuryVoteRecorded(string caseId, string choice, address indexed voter, uint256 votedAt);

    function _caseHash(string memory caseId) internal pure returns (bytes32) {
        return keccak256(bytes(caseId));
    }

    function _actorHash(string memory caseId, address actor) internal pure returns (bytes32) {
        return keccak256(abi.encodePacked(caseId, actor));
    }

    /// @notice Record a verdict once per case. First record wins and can
    ///         never be changed.
    function recordVerdict(
        string calldata caseId,
        string calldata ticker,
        string calldata charge,
        uint16 guiltyBps,
        string calldata verdict
    ) external {
        require(bytes(caseId).length > 0, "caseId required");
        require(guiltyBps <= 10000, "guiltyBps out of range");
        bytes32 h = _caseHash(caseId);
        require(_verdictIndex[h] == 0, "verdict already recorded");

        _verdicts.push(
            Verdict({
                caseId: caseId,
                ticker: ticker,
                charge: charge,
                guiltyBps: guiltyBps,
                verdict: verdict,
                recorder: msg.sender,
                recordedAt: block.timestamp
            })
        );
        _verdictIndex[h] = _verdicts.length;
        emit VerdictRecorded(caseId, ticker, guiltyBps, verdict, msg.sender, block.timestamp);
    }

    /// @notice Claim the "I was on the jury" badge. One per address per case.
    function claimJurorBadge(string calldata caseId) external {
        require(bytes(caseId).length > 0, "caseId required");
        bytes32 key = _actorHash(caseId, msg.sender);
        require(!_badgeClaimed[key], "badge already claimed");
        _badgeClaimed[key] = true;
        badgeCount[_caseHash(caseId)] += 1;
        emit JurorBadgeClaimed(caseId, msg.sender, block.timestamp);
    }

    /// @notice Record a treasury-spend vote. One per address per case.
    function recordTreasuryVote(string calldata caseId, string calldata choice) external {
        require(bytes(caseId).length > 0, "caseId required");
        require(bytes(choice).length > 0, "choice required");
        bytes32 key = _actorHash(caseId, msg.sender);
        require(!_treasuryVoted[key], "already voted");
        _treasuryVoted[key] = true;
        treasuryVotes[_caseHash(caseId)][keccak256(bytes(choice))] += 1;
        emit TreasuryVoteRecorded(caseId, choice, msg.sender, block.timestamp);
    }

    function verdictCount() external view returns (uint256) {
        return _verdicts.length;
    }

    function hasVerdict(string calldata caseId) external view returns (bool) {
        return _verdictIndex[_caseHash(caseId)] != 0;
    }

    function getVerdict(string calldata caseId) external view returns (Verdict memory) {
        uint256 idx = _verdictIndex[_caseHash(caseId)];
        require(idx != 0, "no verdict for case");
        return _verdicts[idx - 1];
    }

    function hasBadge(string calldata caseId, address juror) external view returns (bool) {
        return _badgeClaimed[_actorHash(caseId, juror)];
    }

    function hasTreasuryVoted(string calldata caseId, address voter) external view returns (bool) {
        return _treasuryVoted[_actorHash(caseId, voter)];
    }
}
