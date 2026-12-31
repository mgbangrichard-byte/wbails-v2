/**
 * File: lib/Types/Message.js
 * Purpose: Gitplog module for message.
 */












// Module imports.
import { proto } from '../../WAProto/index.js';

export { proto as WAProto };

// Exported value: AssociationType.
export const AssociationType = proto.MessageAssociation.AssociationType;
// Exported value: ButtonHeaderType.
export const ButtonHeaderType = proto.Message.ButtonsMessage.HeaderType;
// Exported value: ButtonType.
export const ButtonType = proto.Message.ButtonsMessage.Button.Type;
// Exported value: CarouselCardType.
export const CarouselCardType = proto.Message.InteractiveMessage.CarouselMessage.CarouselCardType;
// Exported value: ListType.
export const ListType = proto.Message.ListMessage.ListType;
// Exported value: ProtocolType.
export const ProtocolType = proto.Message.ProtocolMessage.Type;
// Exported value: EventInviteStatus.
export const EventInviteStatus = proto.Message.EventInviteMessage.EventStatus;
// Exported value: WAMessageStubType.
export const WAMessageStubType = proto.WebMessageInfo.StubType;
// Exported value: WAMessageStatus.
export const WAMessageStatus = proto.WebMessageInfo.Status;
// Exported value: WAMessageAddressingMode.
export var WAMessageAddressingMode;
(function (WAMessageAddressingMode) {
    WAMessageAddressingMode["PN"] = "pn";
    WAMessageAddressingMode["LID"] = "lid";
})(WAMessageAddressingMode || (WAMessageAddressingMode = {}));
